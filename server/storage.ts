import { existsSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import type { Pool } from 'pg';

// Widen max before an additive migration; raise min only after the old release is retired.
export const SCHEMA_VERSION_MIN = 1;
export const SCHEMA_VERSION_MAX = 1;

export interface FavoritesStore {
    list(): Promise<string[]>;
    add(id: string): Promise<void>;
    remove(id: string): Promise<void>;
    ready(): Promise<void>;
}

export class PostgresFavorites implements FavoritesStore {
    constructor(private readonly pool: Pool) {}

    async list(): Promise<string[]> {
        const result = await this.pool.query<{ team_id: string }>(
            'SELECT team_id FROM public.favorites ORDER BY added_at, team_id'
        );
        return result.rows.map((row) => row.team_id);
    }

    async add(id: string): Promise<void> {
        await this.pool.query('INSERT INTO public.favorites(team_id) VALUES ($1) ON CONFLICT (team_id) DO NOTHING', [
            id,
        ]);
    }

    async remove(id: string): Promise<void> {
        await this.pool.query('DELETE FROM public.favorites WHERE team_id = $1', [id]);
    }

    async ready(): Promise<void> {
        const result = await this.pool.query<{ version: number }>(
            "SELECT version FROM public.solutiondeploy_schema WHERE app_id = 'team-scoreboard'"
        );
        checkVersion(result.rows[0]?.version);
        await this.pool.query('SELECT team_id FROM public.favorites LIMIT 1');
    }
}

function checkVersion(version: unknown) {
    if (
        !Number.isInteger(version) ||
        (version as number) < SCHEMA_VERSION_MIN ||
        (version as number) > SCHEMA_VERSION_MAX
    )
        throw new Error(
            `Team Scoreboard schema version ${version} is outside ${SCHEMA_VERSION_MIN}..${SCHEMA_VERSION_MAX}.`
        );
}

// Opens an existing database only: it must already be in WAL mode with the schema from deploy/sqlite.
export class SqliteFavorites implements FavoritesStore {
    private readonly db: DatabaseSync;

    constructor(path: string) {
        if (!path || !existsSync(path)) throw new Error(`SQLite database ${path || '(unset)'} does not exist.`);
        this.db = new DatabaseSync(path);
        try {
            this.db.exec('PRAGMA busy_timeout = 5000; PRAGMA synchronous = FULL;');
            const mode = (this.db.prepare('PRAGMA journal_mode').get() as { journal_mode: string }).journal_mode;
            if (mode !== 'wal') throw new Error(`SQLite database ${path} uses journal_mode=${mode}; WAL is required.`);
            this.readySync();
        } catch (error) {
            this.db.close();
            throw error;
        }
    }

    private readySync() {
        const row = this.db
            .prepare("SELECT version FROM solutiondeploy_schema WHERE app_id = 'team-scoreboard'")
            .get() as { version: number } | undefined;
        checkVersion(row?.version);
        this.db.prepare('SELECT team_id FROM favorites LIMIT 1').all();
    }

    async list(): Promise<string[]> {
        const rows = this.db.prepare('SELECT team_id FROM favorites ORDER BY added_at, team_id').all() as {
            team_id: string;
        }[];
        return rows.map((row) => row.team_id);
    }

    async add(id: string): Promise<void> {
        this.db.prepare('INSERT INTO favorites(team_id) VALUES (?) ON CONFLICT (team_id) DO NOTHING').run(id);
    }

    async remove(id: string): Promise<void> {
        this.db.prepare('DELETE FROM favorites WHERE team_id = ?').run(id);
    }

    async ready(): Promise<void> {
        this.readySync();
    }

    close() {
        this.db.close();
    }
}
