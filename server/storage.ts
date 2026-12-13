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
        const version = result.rows[0]?.version;
        if (!Number.isInteger(version) || version! < SCHEMA_VERSION_MIN || version! > SCHEMA_VERSION_MAX)
            throw new Error(
                `Team Scoreboard schema version ${version} is outside ${SCHEMA_VERSION_MIN}..${SCHEMA_VERSION_MAX}.`
            );
        await this.pool.query('SELECT team_id FROM public.favorites LIMIT 1');
    }
}
