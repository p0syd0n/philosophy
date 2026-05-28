import { createLogger } from './logger.js';
const console = createLogger(import.meta);

import { getModel } from './database.js';

import { exec } from 'child_process';
import { fs } from 'fs';
import { exec as execCallback } from 'child_process';
import { promisify } from 'util';

const exec = promisify(execCallback);

export async function runBin(command, dir) {
    try {
        const { stdout, stderr } = await exec(command, { cwd: dir });

        if (stderr) {
            console.error(`Stderr: ${stderr}`);
        }
        
        console.log(`Output: ${stdout}`);
        console.log("It finished");
        
    } catch (error) {
        console.error(`Error: ${error.message}`);
    }
}

export async function runModel(model_id) {
    const model = getModel(model_id);
    if (model == false) return false;
    await runBin(model.run, model.root);
    let logData = fs.readFile(model.logfile, 'utf8');
    console.log(logData);
    logData = JSON.parse(logData);
    
}

