import Database from 'better-sqlite3';
import * as fs from 'fs';
import * as path from 'path';

const DB_PATH = path.join(__dirname, 'restaurant.db');
const SCHEMA_PATH = path.join(__dirname, 'schema.sql');

export function initializeDatabase() {
  const db = new Database(DB_PATH);
  
  // Read and execute schema
  const schema = fs.readFileSync(SCHEMA_PATH, 'utf-8');
  db.exec(schema);
  
  console.log('Database initialized successfully');
  return db;
}

export function getDatabase() {
  return new Database(DB_PATH);
}
