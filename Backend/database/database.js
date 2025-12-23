import Database from "better-sqlite3";

// Creates database file automatically if not exists
const db = new Database("app.db");

// Create table (runs only once)
db.prepare(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT,
    email TEXT,
    age TEXT,
    gender TEXT,
    mobileNo TEXT
  )
`).run();

export default db;
