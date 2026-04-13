import { createLogger } from './util/logger.js';
const console = createLogger(import.meta);

import { config, env} from './util/config.js';
import { add_user, backup } from './util/database.js';
import { auth_user } from './util/database.js';

import express from 'express';
import session from 'express-session';
import path from 'path';
import { fileURLToPath } from 'url';

const app = express();
const __dirname = path.dirname(fileURLToPath(import.meta.url));

const sessionMiddleware = session({
  secret: process.env.SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
  proxy: true,
  cookie: {
    httpOnly: true,
    sameSite: 'strict'
  }
});

app.use(sessionMiddleware);
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// static files
app.use(express.static(path.join(__dirname, 'public')));

app.get("/", (req, res) =>  {
    if (!req.session.username) { return res.redirect("/login"); }
    return res.render("main");
});

app.get("/login", (req, res) => {
    return res.render("login");
});

app.post("/executeLogin", async (req, res) => {
    const username = req.body.username;
    const password = req.body.password;
    if (!username || !password) { return res.redirect("/login"); }
    const authed = await auth_user(username, password);
    if (authed) {
        req.session.username = username;
        return res.redirect("/");
    }
    return res.redirect("/login");
});

app.listen(config.port, () =>  {
    console.log(`Listening on port ${config.port}`)
    //add_user("posydon", "12345")
});