# AI Business Operations Assistant - README

AI-assisted workspace for businesses to manage internal operations, business knowledge, requests and tasks.

## Status

Audit complete. Backend implementation incomplete; backend cannot currently install/run (missing runtime dependencies and scripts). Auth is simulated demo auth. AI uses mock/gateway-abstracted client with no RAG.

## Commands

- Backend: not yet runnable.
- Frontend: npm run dev, npm run build.

## AI

AIClient + MockAIAdapter + OpenAIAdapter. OpenAIAdapter targets RAYNEOPS_AI_GATEWAY_URL / RAYNEOPS_AI_GATEWAY_API_KEY / RAYNEOPS_AI_MODEL.

## Database

SQLite via sqlite3. Tables: workspace_config, users, knowledge_base, requests, tasks, audit_logs.

## Security

Hardcoded demo JWT secret; demo auth; open CORS.

## Next steps

Implement real auth, real migrations, RAG, task/request workflows, audit endpoints.
