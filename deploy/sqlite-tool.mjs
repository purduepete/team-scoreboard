// Team Scoreboard SQLite tool (Node 22.13+). Never touches PostgreSQL; export from PostgreSQL with psql:
//   SELECT json_agg(json_build_object('team_id', team_id, 'added_at',
//       to_char(added_at AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"')) ORDER BY added_at, team_id)
//   FROM public.favorites;
// Commands:
//   node deploy/sqlite-tool.mjs create <new.db> [favorites.json]   new WAL database with schema v1 and optional rows
//   node deploy/sqlite-tool.mjs digest <file.db|favorites.json>     row count and SHA-256 of the ordered rows
//   node deploy/sqlite-tool.mjs export <file.db>                     integrity-checked JSON array in app order (rollback)
/* global process, console */
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const stampPattern = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/;

function readRows(file) {
    if (file.endsWith('.json')) {
        const rows = JSON.parse(readFileSync(file, 'utf8').replace(/^\uFEFF/, '')) ?? [];
        if (!Array.isArray(rows)) throw new Error('favorites JSON must be an array.');
        for (const row of rows) {
            if (typeof row?.team_id !== 'string' || !row.team_id || row.team_id.length > 80)
                throw new Error(`Invalid team_id: ${JSON.stringify(row)}`);
            if (typeof row.added_at !== 'string' || !stampPattern.test(row.added_at))
                throw new Error(`Invalid added_at: ${JSON.stringify(row)}`);
        }
        return rows.map(({ team_id, added_at }) => ({ team_id, added_at }));
    }
    if (!existsSync(file)) throw new Error(`${file} does not exist.`);
    const db = new DatabaseSync(file, { readOnly: true });
    try {
        return db.prepare('SELECT team_id, added_at FROM favorites ORDER BY added_at, team_id').all();
    } finally {
        db.close();
    }
}

function digest(rows) {
    const sorted = [...rows].sort((a, b) =>
        a.added_at === b.added_at ? (a.team_id < b.team_id ? -1 : 1) : a.added_at < b.added_at ? -1 : 1
    );
    const text = sorted.map((row) => `${row.team_id}\t${row.added_at}\n`).join('');
    return {
        rows: sorted.length,
        sha256: createHash('sha256').update(text).digest('hex'),
        order: sorted.map((r) => r.team_id),
    };
}

const [command, file, source] = process.argv.slice(2);
if (command === 'create' && file) {
    if (existsSync(file) || existsSync(`${file}-wal`)) throw new Error(`${file} already exists.`);
    const rows = source ? readRows(source) : [];
    const schema = readFileSync(join(dirname(fileURLToPath(import.meta.url)), 'sqlite', '001_initial.sql'), 'utf8');
    const db = new DatabaseSync(file);
    try {
        const mode = db.prepare('PRAGMA journal_mode = WAL').get().journal_mode;
        if (mode !== 'wal') throw new Error(`journal_mode is ${mode}`);
        db.exec('BEGIN');
        db.exec(schema);
        const insert = db.prepare('INSERT INTO favorites(team_id, added_at) VALUES (?, ?)');
        for (const row of rows) insert.run(row.team_id, row.added_at);
        db.exec('COMMIT');
        const check = db.prepare('PRAGMA integrity_check').get().integrity_check;
        if (check !== 'ok') throw new Error(`integrity_check: ${check}`);
    } finally {
        db.close();
    }
    console.log(JSON.stringify({ created: file, ...digest(readRows(file)) }));
} else if (command === 'digest' && file) {
    console.log(JSON.stringify(digest(readRows(file))));
} else if (command === 'export' && file && !file.endsWith('.json')) {
    // Rollback export: integrity-checked, WAL-aware read, always an explicit JSON array in app order ([] when empty).
    if (!existsSync(file)) throw new Error(`${file} does not exist.`);
    const db = new DatabaseSync(file, { readOnly: true });
    let rows;
    try {
        const check = db.prepare('PRAGMA integrity_check').get().integrity_check;
        if (check !== 'ok') throw new Error(`integrity_check: ${check}`);
        rows = db.prepare('SELECT team_id, added_at FROM favorites ORDER BY added_at, team_id').all();
    } finally {
        db.close();
    }
    for (const row of rows)
        if (!stampPattern.test(row.added_at)) throw new Error(`Invalid added_at: ${JSON.stringify(row)}`);
    console.log(JSON.stringify(rows.map(({ team_id, added_at }) => ({ team_id, added_at }))));
} else {
    console.error(
        'Usage: sqlite-tool.mjs create <new.db> [favorites.json] | digest <file.db|favorites.json> | export <file.db>'
    );
    process.exit(2);
}
