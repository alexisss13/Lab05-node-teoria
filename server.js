// server.js
import express from "express";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;

/*
 Register template engines:
 - pug (package 'pug'): files .pug
 - hbs (package 'hbs'): files .hbs
 - ejs (package 'ejs'): files .ejs
*/

// PUG: express knows pug automatically when template engine is pug
app.engine("pug", (path, options, callback) => {
  // use the pug module directly
  import("pug").then(({ renderFile }) => {
    try {
      const html = renderFile(path, options);
      callback(null, html);
    } catch (err) {
      callback(err);
    }
  }).catch(callback);
});

// HBS: the 'hbs' package exposes a renderer automatically when required by Express,
// but we can rely on app.engine and require('hbs').render
app.engine("hbs", (pathFile, options, callback) => {
  import("hbs").then(({ __esModule, ...hbs }) => {
    // hbs module attaches render function to its exports
    // but dynamic import returns the module namespace; use default if present
    const hbsModule = hbs.default || hbs;
    hbsModule.__express(pathFile, options, callback);
  }).catch(callback);
});

// EJS: use ejs.renderFile
app.engine("ejs", (pathFile, options, callback) => {
  import("ejs").then(({ renderFile }) => {
    renderFile(pathFile, options, callback);
  }).catch(callback);
});

// Tell express where views are
app.set("views", path.join(__dirname, "views"));

// We won't set a single default view engine so we can render different extensions explicitly.
// But set no default (optional):
// app.set("view engine", "pug"); // NOT setting to keep flexible

// Routes
app.get("/", (req, res) => {
  res.send(`
    <h2>Demostración de motores de plantilla</h2>
    <ul>
      <li><a href="/pug">Pug</a></li>
      <li><a href="/hbs">Handlebars (HBS)</a></li>
      <li><a href="/ejs">EJS</a></li>
    </ul>
  `);
});

// Render Pug (views/pug/index.pug)
app.get("/pug", (req, res, next) => {
  res.render("pug/index.pug", { mensaje: "Bienvenidos a los motores de plantilla" }, (err, html) => {
    if (err) return next(err);
    res.send(html);
  });
});

// Render HBS (views/hbs/index.hbs)
app.get("/hbs", (req, res, next) => {
  res.render("hbs/index.hbs", { mensaje: "Bienvenidos a los motores de plantilla" }, (err, html) => {
    if (err) return next(err);
    res.send(html);
  });
});

// Render EJS (views/ejs/index.ejs)
app.get("/ejs", (req, res, next) => {
  res.render("ejs/index.ejs", { mensaje: "Bienvenidos a los motores de plantilla" }, (err, html) => {
    if (err) return next(err);
    res.send(html);
  });
});

// Error handler
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).send("Error interno del servidor: " + err.message);
});

app.listen(PORT, () => {
  console.log(`Servidor ejecutándose en http://localhost:${PORT}`);
});
