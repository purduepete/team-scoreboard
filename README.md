# Team Scoreboard

First entry holds the header, controls, footer and scores until the dashboard, calendar link and saved pinned teams settle. They enter together over 600ms, or appear together without motion under reduced motion. A cached dashboard can display before its background full refresh finishes. Initial errors reveal immediately; refreshes and hash navigation keep the shell visible.

The first-load entrance applies only to the initial header, main and footer. Later keyboard-shortcut dialogs and their backdrops fade over 250ms, with motion disabled under reduced motion.

Personal schedules, live scores and recent results for every NFL, NBA and MLB game, Big Ten football and men's basketball, plus Purdue varsity sports. Games are grouped into Purdue, NFL, Big Ten, MLB and NBA sections, each split by Pacific calendar day. Times use a 24-hour clock in Pacific time, including daylight saving time, regardless of the device's time zone. Purdue's Big Ten games appear in both the Purdue and Big Ten sections. With Show set to All teams, sections start collapsed; any other Show filter opens every section. Switching back to All teams collapses them again. Select a section header to expand or collapse it. Three tabs run Today, Upcoming and Recent. Today opens by default and shows all of today's games. Feed coverage and fetch status are on a separate Source status page (#status), opened from Settings. Favorite teams are listed first within each league/day group and shared across devices. Their card styling is suppressed when Show is Favorites, a single team or Purdue.

Within each league/day group, favorites come first, then games in progress, scheduled games, and completed games. Live NFL games in the red zone lead within each favorite group; those without a field position follow other red-zone games. Start times run oldest to newest within each status in every view, with unknown start times last. When live football or basketball games have the same start time, games with less time remaining come first; games without a usable clock follow those with one. Postponed, canceled and unknown-status games follow completed games. Recent keeps its newest-day-first grouping. In the Purdue group, favorite cards keep the normal background; their star and accent left border remain in Full and Compact. Final games have a bold accent-filled Final badge only in Today. Recent uses plain status text, and final cards have no hatch in any view.

## Display formats

Card metadata stays on one row. Long league/sport/week labels truncate with an ellipsis, keeping the favorite star and status visible. Dates use `mm/dd/yyyy`; Tight cards use `mm/dd`.

The header's game status control cycles through All, Live and Final while keeping the selected teams and leagues. It is enabled only on Today, where Live and Final filter the games, including eligible Custom games. Upcoming and Recent show their normal results regardless of the saved status. The selected status is restored when you return to Today. The control works in every format, and this browser remembers the setting. The clock icon and Last refresh time are at the bottom right of the page, without an attribution paragraph; the manual Refresh button stays in the header. Scores start 12px below the header on phone, tablet and desktop.

The header buttons show the current game status (All, Live, or Final) and display format (Compact or Tight). Click either button to cycle through its options. Settings > Display formats selects which formats are included in the cycle; at least one must remain selected. The browser remembers the selected formats and the current format. A saved Full preference switches to Compact, or to Tight if it is the only selected format.

Compact and Tight use navy cards with orange accents in Midnight. Their cards have 6 px rounded corners and show team logos. Click a game card, or focus it and press Enter or Space, to toggle its details. Opening one card closes any other card. The expanded panel shows a larger matchup header with team logos, records, scores and game status. ESPN's team colors tint the away and home sides of the header; a side uses a neutral tint if ESPN supplies no color. Scoring, available game info and the orange **View game on ESPN** button appear below. Baseball uses one column per inning, including extra innings. Finals omit start time, venue and broadcast.

Compact and Tight show a single grid using the current schedule view and Show selections. Compact places the league and status directly above the team rows. Compact team names use a fixed font size and wrap when they need more room. Favorite cards keep their favorite stripe. Settings and Show stay available in both formats. Dividers fill the gap between cards at group transitions. At phone widths, the vertical gap is 10 px. Upcoming cards show their date and time, and recent finals show their date. Schedule, filter and refresh shortcuts work in both formats.

Compact uses taller team rows, larger logos, and a status badge. Possession uses a fixed dot slot before the team name. The Scored badge appears beneath the scoring team's name, leaving the score in its own column. The Final badge on Today uses the theme accent fill with its matching text color. Tight uses smaller team rows with 12 px of vertical padding and 14 px of horizontal padding inside each card.

Midnight uses a navy header and a subtle dotted page background. Both themes use Roboto Flex throughout. Team names on game cards and in their expanded matchup headers are uppercase. On the cards, team names are semibold at 16 px in Compact and 14 px in Tight. Scores use heavier text with equal-width digits.

In expanded game details, narrow matchup headers place the score below the teams to give names more room. Labels such as Broadcast stay on one line. Long values can wrap. Upcoming games omit the empty scoring-breakdown message. Women's basketball uses Q1–Q4 before overtime; men's college basketball uses H1–H2.

Tight uses up to 3 lines per game: away team and score, home team and score, then a sport icon and game status. Full, Compact and Tight show football possession, down and distance, and field position when supplied by the feed; a red background shows field position in the red zone. If the feed reports a red zone without position, an RZ label appears, except while Scored is visible. Networks and the card-level favorite star are omitted in Tight. In Full, Compact and Tight, an individual favorite's score has a green underline when leading or winning and a red underline when trailing or losing. Ties and games without both scores have no outcome underline.

Favorites appear first across leagues, ordered by games in progress, scheduled games and completed games, then start time oldest to newest. Nonfavorites sort by league (Purdue, NFL, Big Ten, MLB, NBA, then other leagues), then the same status and start-time order. Eligible Custom games join the grid, shared events appear once, and Custom loading/error/no-game cards remain visible. Grouped Custom cards sort by favorites, status and start time by default; a manually saved Custom order still takes priority. Source status is in Settings; its page has a Back to scores link.

The initial favorites load shows a centered, theme-colored 40px spinner after 250ms. Fast requests show no spinner. The spinner and initial results fade in over 0.6s; results replace the spinner immediately when ready. Navigation stays outside the fade, and refreshes and view changes don't replay it. Its loading label stays available to screen readers, and reduced motion disables both the fades and rotation.

After cached scores appear, the automatic startup refetch keeps results visible with subtle dimming and an accessible busy state, then restores full opacity when it finishes or fails. The header's spinning Refresh icon is reserved for a manual refresh.

Settings contains Find team, Edit favorites, Recent, Source status, Calendar, Upcoming and the display format selector. Calendar appears when the server has a configured feed.

## Add a college team for today

Custom stays hidden until at least 1 team is added. Removing the last team or reaching Pacific midnight hides it again. Find team remains available when Custom is hidden.

On Today, select the magnifying glass immediately left of Edit favorites to find a team. Find team switches Show to All teams. Custom is the last group below the league sections and appears only on Today with Show set to All teams. It collapses like the other groups from its section header. The search opens in a modal; close it with Escape, its close button or a click outside. Choose College football or College basketball, and enter at least 2 characters. College basketball covers men's games. Select Add to pin a team's games in Custom. NBA, MLB and NFL already have full scoreboard coverage and aren't included in this search.

On iPhone and iPad, Find team opens with focus on its Close button so the software keyboard stays closed; desktop browsers still focus the search field, and tapping it searches as usual. Adding a team closes the modal and clears the search. Custom teams stay in this browser until Pacific midnight, including across reloads. To remove an added team, open its game details and select **Remove [team]**. On a status card, open **Added team details**. Removing a team leaves any game already on the league scoreboard in place. Up to 20 teams can be added. These additions don't change favorites, calendar subscriptions or game alerts. If a team has no game today, the page says so. Loading, failed and stale feeds have separate messages.

When a recent basketball final on a team schedule is missing period scores, the app checks ESPN's individual game scoreboard for a breakdown that matches the final totals.

The server validates team IDs against ESPN's college directories. Directory requests are cached for 24 hours with shared in-flight requests and retry backoff. Ad-hoc feeds use full schedules, with the browser selecting today's Pacific date. Live games also fetch ESPN event details because team schedules can omit live scores. Routine background refreshes keep the existing score card visible without an extra loading card; failures remain visible. Their separate cache holds up to 128 teams, refreshing hot schedules every 30 seconds and other schedules every 15 minutes. The browser polls every 20 seconds while visible; Refresh requests these feeds after the main dashboard refresh, respecting the same cache intervals.

## Status

Deployed on the OVHcloud VPS `headlonglabs-vps`: https://team-scoreboard.headlonglabs.com/ behind Cloudflare Access, with a Tailscale fallback on port 8801. Favorites live in a SQLite database. iPhone and iPad layout checked on device 10/24/2026.

## Data and coverage

The view and Sport controls have square corners. Their selected background slides between buttons, including keyboard changes. Opened sections fade in over 200 ms, and the page reserves scrollbar space so the toolbar does not shift. Reduced-motion preferences disable these animations.

Live football cards keep a missing down-and-distance value for up to 60 seconds from its last observation, labeled “last reported,” while the clock/status, scores and possession remain unchanged. A new play snapshot or non-live status clears it immediately. This is temporary browser memory shared by the league and Custom card component, and resets when a card is removed or the page reloads. Red-zone and possession indicators always use the current feed.

The Show dropdown accepts multiple teams, leagues and Favorites, and shows games matching any checked choice. It stays open while specific choices are toggled. Selecting All teams clears the other checks, shows every team and closes the dropdown; choosing a specific option clears All teams. Removing the last specific choice returns to All teams. Escape, Tab or clicking outside closes the dropdown. Letter shortcuts replace the selection with their corresponding filter.

The app reads ESPN's public, undocumented `site.api.espn.com` endpoints. They need no key. ESPN can change or remove them without notice, so a broken feed shows an error and keeps the last good data.

NFL, NBA and MLB come from each league's scoreboard (`/apis/site/v2/sports/{sport}/{league}/scoreboard`), which carries live scores. Big Ten football and men's basketball use the college scoreboards filtered to the conference (`?groups=5` for football, `?groups=7` for basketball). NBA, MLB and Big Ten basketball are fetched one Eastern day per request (`?dates=YYYYMMDD`) from 14 days back through 7 days ahead. NFL and Big Ten football are fetched by week (`?week=N&seasontype=T`): the current week, enough past weeks to cover 14 days, and next week. Recent shows finals from the last 1, 3 or 5 days plus past postponed or canceled games in that window. Upcoming shows the next 1, 3 or 5 Pacific days, starting tomorrow, plus games without a date. Choose each range independently under Settings; both default to 1 and are saved in this browser. The Show filter (all teams, favorites, leagues or teams) sits on the same row as the tabs.

Purdue programs use the team schedule endpoint (`/teams/{id}/schedule`) and show live games, the last 3 results and the next 5 games. Live volleyball also uses the match scoreboard (`/scoreboard/{id}`) for sets won and current set points. Cards show the live points in away–home order when ESPN reports both sides, and expanded details show points by set. When the default schedule is empty the server retries once with `?seasontype=2`. ESPN answers HTTP 400 for some sports with no current season; that is treated as no games. Purdue feeds cover football, men's and women's basketball, volleyball, women's soccer (team 20519), baseball (189) and softball (601, under `baseball/college-softball`). Other Purdue programs link to their official schedule.

The catalog lists all 92 pro teams. The 34 teams from the first release keep their original IDs because favorites store them; new teams use `<league>-<espnId>`. Each team's `providerId` holds the ESPN `sport/league/teamId` path.

Caching is in process. Scoreboard pages with a live game or one starting within 30 minutes refetch every 30 seconds, today's page every 10 minutes and future pages every 30 minutes. Past days whose games are all final, postponed or canceled stay cached for 24 hours and are saved to `SCOREBOARD_CACHE_FILE` (on the VPS, `/var/lib/team-scoreboard/scoreboard-cache.json`), so a restart or deploy doesn't refetch two weeks of finals. League feeds read those pages every 30 seconds while hot and every 60 seconds otherwise. Purdue feeds refresh every 30 seconds while hot and every 15 minutes otherwise. Opening or reloading the page shows cached scores, then requests `GET /api/dashboard?refresh=all`, which refetches every page and Purdue feed that can still change before answering; settled past days keep their scores. It is a GET so the read-only web-standard check passes. The Refresh button and last-updated time sit in the sticky header on every page. Refresh posts `/api/refresh` with `scope: live` and refetches only pages and feeds with a game in progress or starting within 30 minutes. Each scope forces at most one ESPN fetch per 30 seconds. Requests share a queue with 500 ms between calls, bounded timeouts and rate-limit backoff, so a cold load of every scoreboard takes about 40 seconds. Favorites stay in the database. The browser polls every 20 seconds and pauses while hidden. When a poll finds a feed due, the server waits up to 5 seconds for that refetch so the same poll returns the new scores, so live scores show within about 30 to 40 seconds. The server also reads the dashboard feeds every 60 seconds with no page open, so caches stay warm and alerts fire on time.

Full and Compact cards show the TV channel (ESPN `broadcasts`). Team records appear only in expanded details (`records` on scoreboards, `record` on Purdue schedules, and the team's current `recordSummary` on games still to play). Schedule feeds accept ESPN's `logos` arrays, and live schedule games load their event scoreboard for current scores and details. Rankings are not shown. NBA cards on a national network (an ESPN `national` market entry other than NBA TV, League Pass or NBCSN, for example ESPN, ABC, NBC or Peacock) get an accent corner in the top-right in every format.

Keyboard shortcuts: `1` through `3` (number row or numpad) select Today, Upcoming and Recent. On Today, `4`, `5` and `6` set game status to All, Live and Final. `A`, `P`, `F`, `K` and `B` set Show to All teams, Purdue, NFL, NBA and MLB; `R` refreshes live scores. They are ignored while typing in a field, while a dropdown is open, and with Ctrl, Alt or Cmd held. Tooltips show the view and game-status shortcuts, and `?` opens an overlay listing every shortcut (Esc, `?` or a click outside closes it).

All game cards list the away team first and the home team second, without AWAY or HOME labels. Live cards show a dot immediately after the name of the team with possession when ESPN reports it. Football cards show down and distance and a red field-position background in the red zone. Baseball cards show outs, runners and the count. For live football, a Scored label appears beside the scoring team's score until ESPN reports the next kickoff. Play history is checked at first sighting, on a score change and while the label is visible. If play history is unavailable or behind the score, the server logs the failure and retries on a later refresh. Other sports flash a changed score for 2.5 seconds (a static outline with reduced motion). The two loads at page open only set the starting scores, so nothing flashes then.

Purdue's Big Ten games arrive from both the Purdue schedule and the Big Ten scoreboard. `shared/reconcile.ts` keeps one copy per ESPN event, preferring the scoreboard copy, and every section shows its score and situation.

## Calendar feed

`GET /calendar/<CALENDAR_TOKEN>.ics` serves an iCalendar subscription for all favorites with ESPN coverage, including Purdue volleyball and every covered program in Purdue All Varsity: the last 30 days and the rest of the season, one event per game with a stable `UID`, finals titled with the score, and `REFRESH-INTERVAL` of 1 hour. Team seasons are cached 6 hours. If any team's schedule has never loaded, the feed answers 503 with `Retry-After: 900` so a calendar keeps its events instead of receiving an empty feed.

Cloudflare Access bypasses only `team-scoreboard.headlonglabs.com/calendar/*` (an Everyone bypass app made by `Set-CloudflareHostnames.ps1 -PublishTeamScoreboardCalendar`), so calendar apps can fetch it. The token is the protection: `CALENDAR_TOKEN` in the host `shared\secrets\app.env` is 32 random bytes in base64url, compared in constant time. A wrong token, or a missing or shorter than 32 character token, returns 404. The page heading shows a Calendar menu with Download, Copy link and Subscribe (`webcal://`) only when the feed is configured; `/api/calendar` stays behind Access. `CALENDAR_ORIGIN` overrides the public origin in that link.

To rotate the token, replace `CALENDAR_TOKEN` in `app.env`, restart the app, and subscribe again with the new link; the old link then returns 404.

## Game alerts

Set `PUSHOVER_CREDENTIAL_FILE` to a protected JSON file outside the repository containing `user` and `token` strings. The server sends a Pushover alert when a favorite's game starts (with the channel) and when it ends (with the final score). Alerts follow all saved favorites, including individually selected Purdue programs and every program in Purdue All Varsity; programs without ESPN coverage cannot generate alerts. The first sighting of a game after a restart only records its status, so a deploy never replays alerts. Without a configured file, alerts are off and the server logs that once. A missing or invalid configured file prevents startup. The Pushover application icon is [deploy/pushover-icon.png](deploy/pushover-icon.png) (72×72).

Terms: [Disney terms of use section 2.B.x](https://disneytermsofuse.com/english/) limits automated extraction. This is a personal app behind Cloudflare Access, used with that risk accepted. Compact and Tight reference team logos hosted by ESPN and show initials when the image is unavailable.

## Development

Use Node 24 or newer:

```powershell
npm ci
npm run dev
```

Vite serves the frontend at `http://127.0.0.1:5173`. It proxies `/api` to loopback port 8801. A separately started backend needs an initialized SQLite database (or the PostgreSQL rollback backend) and the runtime environment values described in `.env.example`. Create a local database with `node deploy/sqlite-tool.mjs create <file.db>`. Build before starting:

```powershell
npm run build
npm start
```

The backend never creates or migrates a database at startup. Missing configuration fails startup; failed storage/schema checks fail readiness. There is no JSON fallback. API tests use in-memory store doubles; SQLite store tests use temporary databases.

```powershell
npm run format:check
npm run lint
npm run typecheck
npm test
npm run build
npm run test:e2e
```

Browser tests use installed Microsoft Edge. Test data is explicitly synthetic and is never used as production fallback.

## Database and deployment

Production runs on the OVHcloud VPS `headlonglabs-vps` (Ubuntu, systemd) through the shared toolkit in solution-deploy `vps/` (entry `team-scoreboard` in `vps/apps.json`):

- Hostname: `https://team-scoreboard.headlonglabs.com/`, behind Cloudflare Access on the VPS tunnel. Only `/calendar/<token>.ics` skips Access; the app checks the token.
- Tailscale: `https://headlonglabs-vps.tail8ad282.ts.net:8801/`
- Database: SQLite at `/var/lib/team-scoreboard/team-scoreboard.db` (WAL), schema in `deploy/sqlite/`
- Secrets: `/etc/team-scoreboard/app.env` (`CALENDAR_TOKEN`) and `/etc/team-scoreboard/pushover.json`
- Backups: daily checked copies pulled to jimbrownhome by `HeadlongLabsVps-Backup`

Storage settings: `STORAGE_BACKEND=sqlite` with `SQLITE_PATH`. The store opens an existing file only, requires WAL and checks the schema version; each connection sets `busy_timeout=5000` and `synchronous=FULL`. `READ_ONLY=true` returns 503 for favorites writes while reads, refresh and the calendar keep working; use it while moving data. `STORAGE_BACKEND=postgresql` with `DATABASE_URL` remains for rollback until the PostgreSQL database is retired.

`deploy/sqlite-tool.mjs` creates a database (`create <new.db> [favorites.json]`) and prints a row count and SHA-256 of the ordered favorites (`digest <file.db|favorites.json>`) to compare copies. The PostgreSQL export query is in the file header.

The app listens only on loopback. Mutations require an allowed Origin and JSON content type and validate IDs against the catalog.

To release a new version: `npm ci`, `npm run build`, `npm prune --omit=dev`, then pack `dist`, `dist-server`, `node_modules`, `deploy` and `package.json` with `tar -czf team-scoreboard-<commit>.tar.gz`, copy it to the VPS and run `sudo bash ~/vps/linux/bootstrap.sh release team-scoreboard <tarball>`. Solution Deploy's `Deploy.ps1` refuses this app.
The theme defaults to Midnight and supports Light and live System preference. PWA appearance was checked on iPhone and iPad on 10/24/2026.

The header shows the last refresh time, an icon-only refresh button, source status and an Appearance palette button. Appearance opens a square segmented theme pill. Refresh uses a centered circular loader while busy and respects reduced motion; source status remains available on both pages.

The theme pill lists Light, Midnight and System, with the same compact spacing and moon icon as Home Automation. On phone widths, Settings and the team filter use icons beside Today / Upcoming / Recent. A colored filter icon indicates an active team selection. The scores page has no introductory heading.

Favorite game cards keep the normal background, with a thin accent outline and a 4px left stripe. Full and Compact also show a solid 16px star. Source status uses the header link to return to scores.
