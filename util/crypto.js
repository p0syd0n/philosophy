import { createLogger } from './logger.js';
const console = createLogger(import.meta);

import argon2 from 'argon2';

export async function hash(password) {
    return await argon2.hash(password);
}

export async function checkHash(hash, password) { 
    return await argon2.verify(hash, password);
}