const sqlite3 = require("sqlite3").verbose();
const path    = require("path");
const fs      = require("fs");

const DB_PATH = path.join(__dirname, "../../lab.db");
const SCHEMA  = path.join(__dirname, "schema.sql");

const db = new sqlite3.Database(DB_PATH);

// تشغيل الـ schema بشكل متزامن عند البدء
const schema = fs.readFileSync(SCHEMA, "utf8");
db.exec(schema);

// Promisify helpers
db.asyncAll = (sql, ...params) =>
  new Promise((res, rej) => db.all(sql, ...params, (err, rows) => err ? rej(err) : res(rows)));

db.asyncGet = (sql, ...params) =>
  new Promise((res, rej) => db.get(sql, ...params, (err, row) => err ? rej(err) : res(row)));

db.asyncRun = (sql, ...params) =>
  new Promise((res, rej) => db.run(sql, ...params, function(err) { err ? rej(err) : res(this); }));

db.asyncExec = (sql) =>
  new Promise((res, rej) => db.exec(sql, (err) => err ? rej(err) : res()));

module.exports = db;
