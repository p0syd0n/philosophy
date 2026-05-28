import { fileURLToPath } from 'node:url';
import path from 'node:path';
import chalk from 'chalk';

const tag = (filename) => chalk.bold.green(`${filename} says,`);

export const createLogger = (meta) => {
  // Extract the filename from the metadata of the calling file
  const filename = path.basename(fileURLToPath(meta.url));

  return {
    log:   (...args) => console.log(  tag(filename), chalk.white(...args)),
    yay:   (...args) => console.log(  tag(filename), chalk.greenBright(...args)),
    warn:  (...args) => console.warn( tag(filename), chalk.yellow(...args)),
    error: (...args) => console.error(tag(filename), chalk.red(...args)),
  };
};