import sqlite3 from 'sqlite3';
import { CREATE_TABLES_SQL } from '../shared/db-schema';

const db = new sqlite3.Database('./database.sqlite');

async function runTests() {
  console.log("Running backend tests...");
  
  // Initialize DB
  db.exec(CREATE_TABLES_SQL);
  
  // Test Knowledge Base
  console.log("Testing Knowledge Base...");
  db.run("INSERT INTO knowledge_base (id, title, content, category, source_reference, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?)", 
    ['kb1', 'SOP 1', 'Always wear safety gear.', 'SOP', 'SOP-001', '2026-11-28', '2026-11-28']);

  // Test Assistant
  console.log("Testing Assistant...");
  // Simulate Assistant logic
  db.all("SELECT content FROM knowledge_base WHERE content LIKE ?", ['%safety%'], (err, rows) => {
    if (err) console.error(err);
    console.log("Assistant found:", rows);
  });
  
  console.log("Backend tests completed (manual inspection required for now due to dependency issues).");
}

runTests();
