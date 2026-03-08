import { createLogger } from './logger.js';
const console = createLogger(import.meta);

import yaml from 'js-yaml';
import fs from 'fs';
import dotenv from "dotenv";


dotenv.config();

export const env = process.env;

export let config = null;

try {
  config = yaml.load(fs.readFileSync(env.CONFIG, 'utf8'));
  console.log(`Config loaded: \n${JSON.stringify(config,  null,  2)}`);
} catch (e) {
  console.error(`Error opening config: ${e}`);
  process.exit(-1);
}