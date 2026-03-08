import { createLogger } from './util/logger.js';
const console = createLogger(import.meta);

import { config, env} from './util/config.js';
import { backup } from './util/database.js';

import express from 'express';
import session from 'express-session';

const app = express();
const __dirname = path.dirname(fileURLToPath(import.meta.url));

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// static files
app.use(express.static(path.join(__dirname, 'public')));

app.get("/", (req, res) =>  {
    console.log("Mained");
    return res.sendStatus(200);
});

app.listen(config.port, () =>  {
    console.log(`Listening on port ${config.port}`)
});