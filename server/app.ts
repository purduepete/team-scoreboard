import express from 'express';
import type { ErrorRequestHandler } from 'express';
import { createHash, timingSafeEqual } from 'node:crypto';
import { z } from 'zod';
import type { Dashboard, Game, SearchTeam, Team, TeamCategory } from '../shared/contracts.js';
import { reconcile } from '../shared/reconcile.js';
import { expandFavorites, leagues, teams } from './catalog.js';
import type { LeagueSource } from './catalog.js';
import { FeedCache } from './feeds.js';
import type { FeedSource } from './feeds.js';
import type { FavoritesStore } from './storage.js';
import { isHot, liveRefreshMs, maxDaysBack } from './provider.js';
import { alertTeamIds } from './alerts.js';
import { buildCalendar } from './calendar.js';
import { addedTeamQuerySchema, searchQuerySchema, TeamSearch } from './team-search.js';

export const notice =
    "Every NFL, NBA and MLB game plus Big Ten football and men's basketball from ESPN, with results for the last 14 days and games 7 days ahead. Purdue shows live games, its last 3 results and its next 5 games. Opening the page refetches everything; live scores refresh about every 30 seconds, and Refresh refetches games in progress.";

export interface SportsSource {
    league(source: LeagueSource, daysBack: number): Promise<Game[]>;
    schedule(team: Team, full?: boolean): Promise<Game[]>;
    teamDirectory?(category: TeamCategory): Promise<SearchTeam[]>;
    season(team: Team): Promise<Game[]>;
    refreshLive(): void;
    refreshAll(): void;
}

const digest = (value: string) => createHash('sha256').update(value).digest();

// The calendar URL carries a secret token because Cloudflare Access lets /calendar/* through without
// sign-in, so calendar apps can fetch it.
export function calendarTokenMatches(token: string | undefined, file: string): boolean {
    if (!token || token.length < 32) return false;
    return timingSafeEqual(digest(file), digest(`${token}.ics`));
}

const daysSchema = z.coerce.number().int().min(1).max(maxDaysBack).catch(3);

export function dashboardSources(favorites: string[], sports: SportsSource, daysBack = 3): FeedSource[] {
    return [
        ...leagues.map((source): FeedSource => ({
            // The window is part of the id so a new setting doesn't reuse a feed built for another window.
            id: `${source.id}-${daysBack}d`,
            label: source.label,
            note: source.byWeek
                ? `Every game from the last ${Math.ceil(daysBack / 7)} week(s) through next week.`
                : `Every game from ${daysBack} day(s) back to 7 days ahead.`,
            officialUrl: source.scoreboardUrl,
            load: () => sports.league(source, daysBack),
            // The provider caches each scoreboard page and only refetches pages that are due.
            interval: (games, now) => (isHot(games, now) ? liveRefreshMs : 60_000),
        })),
        ...expandFavorites(favorites)
            .filter((team) => team.purdue)
            .map((team): FeedSource => ({
                id: team.id,
                label: team.name,
                note: team.coverageNote,
                officialUrl: team.officialUrl,
                purdue: true,
                ...(team.providerId ? { load: () => sports.schedule(team) } : {}),
            })),
    ];
}

export function createApp(options: {
    store: FavoritesStore;
    feeds: FeedCache;
    sports: SportsSource;
    allowedOrigins: string[];
    staticDirectory?: string;
    contentSecurityPolicy?: string;
    calendar?: { token: string; origin: string };
    clock?: () => number;
    // Set during data moves: favorites writes return 503; reads, refresh and the calendar keep working.
    readOnly?: boolean;
}) {
    const clock = options.clock ?? Date.now;
    const addedFeeds = new FeedCache(clock, undefined, 128);
    const teamSearch = new TeamSearch((category) => {
        if (!options.sports.teamDirectory) throw new Error('College team directory is unavailable.');
        return options.sports.teamDirectory(category);
    }, clock);
    const calendarToken = options.calendar && options.calendar.token.length >= 32 ? options.calendar : undefined;
    const app = express();
    app.disable('x-powered-by');
    const allowedHosts = new Set(options.allowedOrigins.map((origin) => new URL(origin).host));
    app.use((req, res, next) => {
        res.setHeader('X-Content-Type-Options', 'nosniff');
        res.setHeader('Referrer-Policy', 'same-origin');
        res.setHeader('Cache-Control', 'no-store');
        if (options.contentSecurityPolicy) res.setHeader('Content-Security-Policy', options.contentSecurityPolicy);
        const loopbackReadiness =
            req.path === '/api/health' &&
            ['GET', 'HEAD'].includes(req.method) &&
            /^127\.0\.0\.1:\d+$/.test(req.headers.host ?? '');
        if (!allowedHosts.has(req.headers.host ?? '') && !loopbackReadiness) {
            res.status(403).json({ error: 'Unrecognized request host.' });
            return;
        }
        if (!['GET', 'HEAD', 'OPTIONS'].includes(req.method)) {
            if (
                !req.headers.origin ||
                !options.allowedOrigins.includes(req.headers.origin) ||
                !req.is('application/json') ||
                req.headers['sec-fetch-site'] === 'cross-site'
            ) {
                res.status(403).json({ error: 'Favorites writes require an allowed origin and JSON request.' });
                return;
            }
        }
        next();
    });
    app.use(express.json({ limit: '4kb' }));
    if (options.readOnly)
        app.use('/api/favorites', (req, res, next) => {
            if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) return next();
            res.status(503).json({ error: 'Team Scoreboard is read-only while data moves. Please retry shortly.' });
        });
    app.get('/api/team-search', async (req, res) => {
        const parsed = searchQuerySchema.safeParse(req.query);
        if (!parsed.success) {
            res.status(400).json({ error: 'Choose a supported sport and a search of 2 to 80 characters.' });
            return;
        }
        const result = await teamSearch.search(parsed.data.sport, parsed.data.q);
        res.status(result.error && !result.stale ? 503 : 200).json(result);
    });
    app.get('/api/added-teams', async (req, res) => {
        const parsed = addedTeamQuerySchema.safeParse(req.query);
        if (!parsed.success) {
            res.status(400).json({ error: 'Choose a supported sport and a numeric ESPN team ID.' });
            return;
        }
        const directory = await teamSearch.directory(parsed.data.sport);
        const team = directory.teams.find((team) => team.providerId.split('/').at(-1) === parsed.data.id);
        if (!team) {
            res.status(directory.error ? 503 : 404).json({ error: directory.error ?? 'Unknown team in this sport.' });
            return;
        }
        const feed = addedFeeds.get({
            id: `added-${team.category}-${parsed.data.id}`,
            label: team.name,
            note: 'ESPN full team schedule and results.',
            officialUrl: team.officialUrl,
            load: () => options.sports.schedule(team, true),
        });
        if (directory.error) {
            feed.stale = true;
            feed.error = [feed.error, directory.error].filter(Boolean).join(' ');
        }
        res.status(feed.error && !feed.pending && feed.updatedAt === null ? 503 : 200).json({ team, feed });
    });
    app.get('/api/health', async (_req, res) => {
        try {
            await options.store.ready();
            res.json({ ok: true });
        } catch (error) {
            console.error('Readiness failed:', error instanceof Error ? error.message : 'Unknown storage failure');
            res.status(503).json({ ok: false, error: 'Database unavailable or schema not initialized.' });
        }
    });
    const lastForced = { live: 0, all: 0 };
    // "all" (page load) refetches every page and feed; "live" (Refresh button) only games in
    // progress. Each scope forces at most one ESPN fetch per 30 seconds.
    const forceRefresh = async (scope: 'live' | 'all', days: number) => {
        if (Date.now() - lastForced[scope] > 30_000) {
            lastForced[scope] = Date.now();
            if (scope === 'all') {
                options.sports.refreshAll();
                options.feeds.invalidate();
            } else {
                options.sports.refreshLive();
                // League feeds ask the provider, which refetches only its hot pages.
                options.feeds.invalidate((id, games) => id.startsWith('league-') || isHot(games, Date.now()));
            }
        }
        const favorites = await options.store.list();
        for (const source of dashboardSources(favorites, options.sports, days)) options.feeds.get(source);
        let timer: NodeJS.Timeout | undefined;
        await Promise.race([options.feeds.settle(), new Promise((resolve) => (timer = setTimeout(resolve, 20_000)))]);
        clearTimeout(timer);
    };
    app.post('/api/refresh', async (req, res) => {
        const parsed = z
            .object({ days: daysSchema, scope: z.enum(['live', 'all']).default('live') })
            .strict()
            .safeParse(req.body);
        if (!parsed.success) {
            res.status(400).json({ error: 'Send the results window in days.' });
            return;
        }
        await forceRefresh(parsed.data.scope, parsed.data.days);
        res.status(204).end();
    });
    app.get('/api/dashboard', async (req, res) => {
        const days = daysSchema.parse(req.query.days);
        // Page load asks for a full refetch with a GET so it stays a read; the refetch only
        // replaces cached public scores and is throttled like the POST.
        if (req.query.refresh === 'all') await forceRefresh('all', days);
        const favorites = await options.store.list();
        const unknown = favorites.filter((id) => !teams.some((team) => team.id === id));
        if (unknown.length) throw new Error('Stored favorites contain unsupported team identifiers.');
        const sources = dashboardSources(favorites, options.sports, days);
        // When this poll starts a refetch, wait briefly so it returns the new scores instead of the
        // previous snapshot. Loads started by another request (the page-load sweep) are not waited on.
        const started = sources.map((source) => options.feeds.load(source)).filter((load) => load !== null);
        if (started.length) {
            let timer: NodeJS.Timeout | undefined;
            await Promise.race([Promise.all(started), new Promise((resolve) => (timer = setTimeout(resolve, 5_000)))]);
            clearTimeout(timer);
        }
        const dashboard: Dashboard = {
            favorites,
            teams,
            feeds: sources.map((source) => options.feeds.get(source)),
            liveAvailable: true,
            notice,
        };
        res.json(dashboard);
    });
    app.post('/api/favorites', async (req, res) => {
        const parsed = z.object({ teamId: z.string() }).strict().safeParse(req.body);
        if (!parsed.success || !teams.some((team) => team.id === parsed.data.teamId)) {
            res.status(400).json({ error: 'Choose a team from the supported catalog.' });
            return;
        }
        await options.store.add(parsed.data.teamId);
        res.status(204).end();
    });
    app.delete('/api/favorites/:teamId', async (req, res) => {
        if (!teams.some((team) => team.id === req.params.teamId)) {
            res.status(400).json({ error: 'Unknown favorite team.' });
            return;
        }
        await options.store.remove(req.params.teamId);
        res.status(204).end();
    });
    app.get('/api/calendar', (_req, res) => {
        if (!calendarToken) {
            res.status(404).json({ error: 'The calendar feed is not configured.' });
            return;
        }
        res.json({ url: `${calendarToken.origin}/calendar/${calendarToken.token}.ics` });
    });
    app.use('/api', (_req, res) => res.status(404).json({ error: 'Unknown API route.' }));
    app.get('/calendar/:file', async (req, res) => {
        if (!calendarToken || !calendarTokenMatches(calendarToken.token, req.params.file)) {
            res.status(404).type('text/plain').send('Not found.');
            return;
        }
        const favorites = await options.store.list();
        const watched = alertTeamIds(favorites);
        const watchedTeams = expandFavorites(favorites).filter((team) => watched.includes(team.id) && team.providerId);
        const seasons = await Promise.allSettled(watchedTeams.map((team) => options.sports.season(team)));
        // An empty or partial feed would delete events from subscribed calendars, so ask the client to retry.
        if (seasons.some((result) => result.status === 'rejected')) {
            res.setHeader('Retry-After', '900');
            res.status(503).type('text/plain').send('Schedules are temporarily unavailable.');
            return;
        }
        const dashboard = dashboardSources(favorites, options.sports, maxDaysBack).flatMap(
            (source) => options.feeds.get(source).games
        );
        const seasonGames = seasons.flatMap((result) => (result.status === 'fulfilled' ? result.value : []));
        const games = [...reconcile([...seasonGames, ...dashboard]).values()].filter((game) =>
            game.teamIds.some((id) => watched.includes(id))
        );
        res.setHeader('Content-Type', 'text/calendar; charset=utf-8');
        res.setHeader('Content-Disposition', 'inline; filename="team-scoreboard.ics"');
        res.send(buildCalendar(games, clock()));
    });
    app.use('/calendar', (_req, res) => res.status(404).type('text/plain').send('Not found.'));
    if (options.staticDirectory) app.use(express.static(options.staticDirectory, { dotfiles: 'deny' }));
    const handleError: ErrorRequestHandler = (error: unknown, _req, res, _next) => {
        if (error instanceof SyntaxError) {
            res.status(400).json({ error: 'Request body must be valid JSON.' });
            return;
        }
        console.error('Request failed:', error instanceof Error ? error.message : 'Unknown request failure');
        res.status(503).json({ error: 'Team Scoreboard could not read or save data. Please retry.' });
    };
    app.use(handleError);
    return app;
}
