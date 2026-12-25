-- SQLite schema version 1. Create databases only with deploy/sqlite-tool.mjs, which also sets WAL mode.
-- added_at is UTC ISO 8601 with milliseconds, so text order is time order.
CREATE TABLE solutiondeploy_schema (
    app_id TEXT PRIMARY KEY,
    version INTEGER NOT NULL CHECK (version > 0)
) STRICT;
CREATE TABLE favorites (
    team_id TEXT PRIMARY KEY CHECK (length(team_id) BETWEEN 1 AND 80),
    added_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
        CHECK (added_at GLOB '[0-9][0-9][0-9][0-9]-[0-9][0-9]-[0-9][0-9]T[0-9][0-9]:[0-9][0-9]:[0-9][0-9].[0-9][0-9][0-9]Z')
) STRICT;
INSERT INTO solutiondeploy_schema(app_id, version) VALUES ('team-scoreboard', 1);
