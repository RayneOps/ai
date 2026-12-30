export const SCHEMA_VERSION = 1;

export const CREATE_TABLES_SQL = `
-- Workspace Configuration
CREATE TABLE IF NOT EXISTS workspace_config (
  id TEXT PRIMARY KEY DEFAULT 'default',
  business_name TEXT NOT NULL,
  departments TEXT NOT NULL, -- JSON array
  operating_hours TEXT NOT NULL, -- JSON
  updated_at TEXT NOT NULL
);

-- Users & Roles
CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  workspace_id TEXT NOT NULL, -- Isolation
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  role TEXT NOT NULL CHECK (role IN ('admin', 'manager', 'staff')),
  created_at TEXT NOT NULL
);

-- Business Knowledge
CREATE TABLE IF NOT EXISTS knowledge_base (
  id TEXT PRIMARY KEY,
  workspace_id TEXT NOT NULL, -- Isolation
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  category TEXT NOT NULL, -- FAQ, SOP, Policy
  source_reference TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

-- Requests
CREATE TABLE IF NOT EXISTS requests (
  id TEXT PRIMARY KEY,
  workspace_id TEXT NOT NULL, -- Isolation
  title TEXT NOT NULL,
  category TEXT NOT NULL,
  priority TEXT NOT NULL CHECK (priority IN ('low', 'medium', 'high', 'urgent')),
  requester_id TEXT NOT NULL REFERENCES users(id),
  owner_id TEXT REFERENCES users(id),
  due_date TEXT,
  status TEXT NOT NULL CHECK (status IN ('draft', 'open', 'in_progress', 'resolved', 'closed')) DEFAULT 'draft',
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

-- Tasks
CREATE TABLE IF NOT EXISTS tasks (
  id TEXT PRIMARY KEY,
  workspace_id TEXT NOT NULL, -- Isolation
  request_id TEXT REFERENCES requests(id),
  title TEXT NOT NULL,
  description TEXT,
  assigned_to TEXT REFERENCES users(id),
  due_date TEXT,
  status TEXT NOT NULL CHECK (status IN ('pending', 'in_progress', 'completed', 'escalated')) DEFAULT 'pending',
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

-- Audit Log for Human Approval
CREATE TABLE IF NOT EXISTS audit_logs (
  id TEXT PRIMARY KEY,
  entity_type TEXT NOT NULL,
  entity_id TEXT NOT NULL,
  action TEXT NOT NULL,
  proposed_changes TEXT NOT NULL, -- JSON
  status TEXT NOT NULL CHECK (status IN ('draft', 'approved', 'rejected')) DEFAULT 'draft',
  approver_id TEXT REFERENCES users(id),
  created_at TEXT NOT NULL
);
`;

export const DROP_TABLES_SQL = `
DROP TABLE IF EXISTS audit_logs;
DROP TABLE IF EXISTS tasks;
DROP TABLE IF EXISTS requests;
DROP TABLE IF EXISTS knowledge_base;
DROP TABLE IF EXISTS users;
DROP TABLE IF EXISTS workspace_config;
`;
