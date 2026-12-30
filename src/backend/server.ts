import express from 'express';
import cors from 'cors';
import sqlite3 from 'sqlite3';
import { randomUUID } from 'crypto';
import jwt from 'jsonwebtoken';
import { CREATE_TABLES_SQL } from '../shared/db-schema';
import { MockAIAdapter } from './aiClient';
import { OpenAIAdapter } from './openaiClient';
import { AIClient } from './aiClient';
import { authenticate } from './middleware/auth';

const app = express();
const port = 3000;
let aiClient: AIClient;

try {
  aiClient = new OpenAIAdapter();
} catch (e) {
  console.warn("Falling back to MockAIAdapter");
  aiClient = new MockAIAdapter();
}
const JWT_SECRET = process.env.JWT_SECRET || 'super-secret-key-change-in-production';

app.use(cors());
app.use(express.json());

const db = new sqlite3.Database('./database.sqlite');

db.serialize(() => {
  db.exec(CREATE_TABLES_SQL);
  // Seed demo user
  db.run("INSERT OR IGNORE INTO users (id, name, email, role, created_at) VALUES (?, ?, ?, ?, ?)", 
    ['admin-id', 'Admin User', 'admin@rayneops.com', 'admin', new Date().toISOString()]);
});

app.get('/health', (req, res) => {
  res.status(200).json({ status: 'ok' });
});

app.post('/login', (req, res) => {
  const { email, password } = req.body;
  // Demo: hardcoded check
  if (email === 'admin@rayneops.com') {
    // Adding workspaceId to the token
    const token = jwt.sign({ id: 'admin-id', role: 'admin', workspaceId: 'default' }, JWT_SECRET, { expiresIn: '1h' });
    return res.json({ token, user: { id: 'admin-id', role: 'admin', workspaceId: 'default' } });
  }
  res.status(401).json({ error: 'Invalid credentials' });
});

// Protected routes
app.use(authenticate);

// Request Intake
app.post('/requests', (req: any, res) => {
  const { title, category, priority, requester_id } = req.body;
  const workspaceId = req.user.workspaceId; // Filter by workspace
  const id = randomUUID();
  const created_at = new Date().toISOString();
  
  db.run(
    'INSERT INTO requests (id, workspace_id, title, category, priority, requester_id, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
    [id, workspaceId, title, category, priority, requester_id, created_at, created_at],
    (err) => {
      if (err) return res.status(500).json({ error: err.message });
      res.status(201).json({ id, title, category, priority, status: 'draft' });
    }
  );
});

app.get('/requests', (req: any, res) => {
  const workspaceId = req.user.workspaceId;
  db.all('SELECT * FROM requests WHERE workspace_id = ?', [workspaceId], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

// Business Knowledge
app.post('/knowledge', (req: any, res) => {
  const { title, content, category, source_reference } = req.body;
  const workspaceId = req.user.workspaceId;
  const id = randomUUID();
  const created_at = new Date().toISOString();
  
  db.run(
    'INSERT INTO knowledge_base (id, workspace_id, title, content, category, source_reference, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
    [id, workspaceId, title, content, category, source_reference, created_at, created_at],
    (err) => {
      if (err) return res.status(500).json({ error: err.message });
      res.status(201).json({ id, title, category });
    }
  );
});

app.get('/knowledge', (req: any, res) => {
  const workspaceId = req.user.workspaceId;
  db.all('SELECT * FROM knowledge_base WHERE workspace_id = ?', [workspaceId], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

// Task Management
app.post('/tasks', (req: any, res) => {
  const { title, description, request_id, assigned_to, due_date } = req.body;
  const workspaceId = req.user.workspaceId;
  const id = randomUUID();
  const created_at = new Date().toISOString();
  
  db.run(
    'INSERT INTO tasks (id, workspace_id, title, description, request_id, assigned_to, due_date, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
    [id, workspaceId, title, description, request_id, assigned_to, due_date, created_at, created_at],
    (err) => {
      if (err) return res.status(500).json({ error: err.message });
      res.status(201).json({ id, title, status: 'pending' });
    }
  );
});

app.get('/tasks', (req: any, res) => {
  const workspaceId = req.user.workspaceId;
  db.all('SELECT * FROM tasks WHERE workspace_id = ?', [workspaceId], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

const emailAdapter = {
  send: (to: string, subject: string, body: string) => {
    console.log(`[Demo] Email sent to ${to}: ${subject}`);
    return Promise.resolve({ success: true, demo: true });
  }
};

app.listen(port, () => {
  console.log(`Server running at http://127.0.0.1:${port}`);
});
