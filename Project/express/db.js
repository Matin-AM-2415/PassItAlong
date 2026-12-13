import { DatabaseSync } from 'node:sqlite';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { mkdir, readFile } from 'node:fs/promises';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const databasePath = process.env.PASSITALONG_DB_PATH
    ? path.resolve(process.env.PASSITALONG_DB_PATH)
    : path.join(__dirname, 'database', 'passitalong.db');
const setupPath = path.join(__dirname, 'database-setup.sql');

await mkdir(path.dirname(databasePath), { recursive: true });

const db = new DatabaseSync(databasePath);

console.log('Connected to the database.');

export default db;
export { db };

export function run(sql, params = []) {
    const result = db.prepare(sql).run(...params);

    return {
        lastID: Number(result.lastInsertRowid),
        changes: Number(result.changes)
    };
}

export function get(sql, params = []) {
    return db.prepare(sql).get(...params);
}

export function all(sql, params = []) {
    return db.prepare(sql).all(...params);
}

export async function initDatabase() {
    const setupSQL = await readFile(setupPath, 'utf8');
    db.exec(setupSQL);
    console.log('Database initialized successfully.');
}
