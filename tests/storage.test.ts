import type { Pool } from 'pg';
import { describe, expect, it } from 'vitest';
import { PostgresFavorites } from '../server/storage.js';

const at = (version: unknown) =>
    new PostgresFavorites({
        query: async (sql: string) => ({ rows: sql.includes('solutiondeploy_schema') ? [{ version }] : [] }),
    } as unknown as Pool);

describe('PostgresFavorites.ready', () => {
    it('accepts only the supported schema range', async () => {
        await expect(at(1).ready()).resolves.toBeUndefined();
        for (const version of [0, 2, '1', undefined])
            await expect(at(version).ready()).rejects.toThrow(/schema version/);
    });
});
