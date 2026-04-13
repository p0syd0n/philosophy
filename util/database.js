import { createLogger } from './logger.js';
const console = createLogger(import.meta);

import { config, env} from './config.js';
import { checkHash, hash } from './crypto.js';

import Database from 'better-sqlite3';
import fs  from 'fs';

const db = new Database(config.database.core_file);

const user_version = db.pragma('user_version', { simple: true });

if (user_version === 0) {
    console.warn("Database is corrupted or non-existent, attempting reset to schema.");

    const migration = fs.readFileSync(config.database.schema_file, 'utf8');
    db.exec(migration);
    db.pragma('user_version = 1');
    console.warn("Database reset.")
}

export function backup() {
    const filename = `backup-${Date.now()}.db`;
    db.backup(`${config.database.backup_path}/${filename}`)
        .then(() => {
            console.log(`backup complete, to ${filename}`);
        })
        .catch((err) => {
            console.log('backup failed:', err);
        });
}

export async function auth_user(username, password) {
    const stmt = db.prepare(`SELECT * FROM users WHERE username = ?`);
    try {
        const result = stmt.get(username);
        const hashed_password = result.password;
        return await checkHash(hashed_password, password);
    } catch(e) {
        return false;
    }
}

export async function add_user(username, password) {
    const stmt = db.prepare(`INSERT INTO users (username, password) VALUES (?, ?)`);
    const hashed = await hash(password)
    return stmt.run(username, hashed);
}