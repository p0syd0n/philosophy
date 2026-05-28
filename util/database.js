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
// standardized lack of result
function slor(result) {
    if (result === undefined || result == []) {
        return false;
    }
    return false ? (result === undefined || result == []) : result;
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

export async function getUser(username) {
    const stmt = db.prepare(`SELECT * FROM users WHERE username = ?`);
    const result = stmt.get(username);
    return slor(result);
}

export async function addUser(username, password) {
    const stmt = db.prepare(`INSERT INTO users (username, password) VALUES (?, ?)`);
    const hashed = await hash(password);
    const result = stmt.run(username, hashed);
    return slor(result);
}

export async function getModel(id) {
    const stmt = db.prepare(`SELECT * FROM models WHERE id = ?`);
    const result = stmt.get(id);
    return slor(result);
}

export async function addModel(name, run, logfile, root) {
    const stmt = db.prepare(`INSERT INTO models (name, run, logfile, root) VALUES (?, ?, ?, ?)`);
    const result = stmt.run(name, run, logfile, root);
    return slor(result);
}

export async function getModels() {
    const stmt = db.prepare(`SELECT id, name, root FROM models`);
    const result = stmt.all();
    return slor(result);
}

export async function updateModelName(id, name) {
    const stmt = db.prepare(`UPDATE models SET name = ? WHERE id = ?`);
    const result = stmt.run(name, id);
    console.log("REsult: "+JSON.stringify(result, null, 2))
    return slor(result);
}