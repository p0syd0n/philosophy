import { createLogger } from './logger.js';
const console = createLogger(import.meta);

import { config, env} from './config.js';

import Database from 'better-sqlite3';
import fs  from 'fs';

const database = new Database(config.database.core_file);

const user_version = database.pragma('user_version', { simple: true });

if (user_version === 0) {
    console.warn("Database is corrupted or non-existent, attempting reset to schema.");

    const migration = fs.readFileSync(config.database.schema_file, 'utf8');
    database.exec(migration);
    database.pragma('user_version = 1');
    console.warn("Database reset.")
}

export function backup() {
    const filename = `backup-${Date.now()}.db`;
    database.backup(`${config.database.backup_path}/${filename}`)
        .then(() => {
            console.log(`backup complete, to ${filename}`);
        })
        .catch((err) => {
            console.log('backup failed:', err);
        });
}

