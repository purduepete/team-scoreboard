import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import type { Pool } from 'pg';
import { afterEach, describe, expect, it } from 'vitest';
import { PostgresFavorites, SqliteFavorites } from '../server/storage.js';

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

describe('SqliteFavorites', () => {
    const dirs: string[] = [];
    const tool = (...args: string[]) =>
        JSON.parse(
            execFileSync(process.execPath, ['--no-warnings', 'deploy/sqlite-tool.mjs', ...args], { encoding: 'utf8' })
        );
    const fresh = () => {
        const dir = mkdtempSync(join(tmpdir(), 'ts-sqlite-'));
        dirs.push(dir);
        return dir;
    };
    afterEach(() => {
        for (const dir of dirs.splice(0)) rmSync(dir, { recursive: true, force: true });
    });

    it('keeps imported order, adds once and removes one favorite', async () => {
        const dir = fresh();
        const rows = [
            { team_id: 'nba-29', added_at: '2026-10-02T00:00:00.000Z' },
            { team_id: '134873', added_at: '2026-10-01T00:00:00.000Z' },
        ];
        writeFileSync(join(dir, 'favorites.json'), JSON.stringify(rows));
        const created = tool('create', join(dir, 'app.db'), join(dir, 'favorites.json'));
        expect(created).toMatchObject({ rows: 2, order: ['134873', 'nba-29'] });
        expect(created.sha256).toBe(tool('digest', join(dir, 'favorites.json')).sha256);
        const store = new SqliteFavorites(join(dir, 'app.db'));
        try {
            await store.add('purdue-all');
            await store.add('purdue-all');
            await store.remove('134873');
            expect(await store.list()).toEqual(['nba-29', 'purdue-all']);
            await expect(store.ready()).resolves.toBeUndefined();
        } finally {
            store.close();
        }
    });

    it('exports an explicit array in app order, including an empty one', () => {
        const dir = fresh();
        tool('create', join(dir, 'empty.db'));
        expect(tool('export', join(dir, 'empty.db'))).toEqual([]);
        const rows = [
            { team_id: 'nba-29', added_at: '2026-10-02T00:00:00.000Z' },
            { team_id: '134873', added_at: '2026-10-01T00:00:00.000Z' },
        ];
        writeFileSync(join(dir, 'favorites.json'), JSON.stringify(rows));
        tool('create', join(dir, 'app.db'), join(dir, 'favorites.json'));
        expect(tool('export', join(dir, 'app.db'))).toEqual([rows[1], rows[0]]);
    });

    it('refuses a missing file, a non-WAL file and an unsupported schema', () => {
        const dir = fresh();
        expect(() => new SqliteFavorites(join(dir, 'missing.db'))).toThrow(/does not exist/);
        const plain = join(dir, 'plain.db');
        new DatabaseSync(plain).close();
        expect(() => new SqliteFavorites(plain)).toThrow(/WAL is required/);
        const future = join(dir, 'future.db');
        tool('create', future);
        const db = new DatabaseSync(future);
        db.exec("UPDATE solutiondeploy_schema SET version = 2 WHERE app_id = 'team-scoreboard'");
        db.close();
        expect(() => new SqliteFavorites(future)).toThrow(/schema version 2/);
    });
});
