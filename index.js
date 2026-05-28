import { createLogger } from './util/logger.js';
const console = createLogger(import.meta);

import { config, env} from './util/config.js';
import { addUser, backup, addModel, getModel, getModels, updateModelName } from './util/database.js';
import { getUser } from './util/database.js';
import { checkHash } from './util/crypto.js';

import express from 'express';
import session from 'express-session';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';
import os from 'os';
import crypto from 'crypto';
import { execSync } from 'child_process';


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

app.get("/", async (req, res) =>  {
    if (!req.session.username) { return res.redirect("/login"); }
    // Get all models for the selectModel dialog
    const models = await getModels();
    //console.log("MODELS:::\n\n" + JSON.stringify(models, null, 2))
    // Check if a specific model is chosen
    const model_id = req.query.model_id ? req.query.model_id : "";
    const model_data = getModel(model_id);
    if (!model_data) {
        return res.render("main", { message: "Failed fetching model" })
    }
    return res.render("main", { model: model_data, models: models, message: req.query.message ? req.query.message : "" });
});

app.get("/login", (req, res) => {
    let message = req.query.message ? req.query.message : "";
    if (req.session.username) {
        message = "You are already logged in"
    }

    return res.render("login", { message });
});

app.post("/executeLogin", async (req, res) => {
    const username = req.body.username;
    const password = req.body.password;
    if (!username || !password) { return res.redirect("/login"); }
    const user = await getUser(username);
    console.log("USER: "+user);
    if (!user) {
        return res.redirect("/login?message=User not found");
    }
    console.log(user.password, password);
    const authed = await checkHash(user.password, password);
    if (authed) {
      req.session.uuid = crypto.randomUUID();
      req.session.username = username;
      return res.redirect("/");
    }
    return res.redirect("/login?message=Login failed");
});

app.get("/pickFile", (req, res) => {
  console.log("Picking another file!!!");
  const file = execSync("zenity --file-selection").toString().trim();
  console.log(`File ${file} picked`);
  return res.json({"path": file})
});

app.get("/pickFolder", (req, res) => {
  const folder = execSync("zenity --file-selection --directory").toString().trim();
  console.log(`Folder ${folder} picked`);
  return res.json({"path": folder});
});

app.post("/updateModelName", async (req, res) => {
  console.log("Updating model name:)")
  if (!req.session.username) { return res.redirect("/login"); }
  const { id, name } = req.body;
  if (!id || !name) {
    res.redirect("/?message=Please try again (id or new name was missing)");
  }

  const result = await updateModelName(id, name);
  if (!result) {
    res.redirect("/?message=Failure updating model name");
  }
  return res.sendStatus(200);
});

app.post("/executeRegisterModel", async (req, res) => {
  if (!req.session.username) { return res.redirect("/login"); }
  console.log("Executing register model");
  const { name, run, logfile, root } = req.body;
  if (!name || !run || !logfile || !root) {
    return res.redirect("/?message=You missed something.")
  }
  console.log("Adding a model");
  const result = await addModel(name, run, logfile, root);
  if (!result) {
    console.log("No result?")
  }
  console.log(JSON.stringify(result, null, 2));
  return res.redirect("/");
});



app.listen(config.port, async () =>  {
    console.log(`Listening on port ${config.port}`);
    //addUser("posydon", "12345")
});