# Architecture and Limitations

## Single-Tenant Assumption
This MVP assumes a single-tenant deployment (`workspace_config` is the sole tenant). All database queries currently access the entire table without filtering by `workspace_id`. If multi-tenancy is required, every table (requests, tasks, knowledge_base, users, audit_logs) must include a `workspace_id` column, and all queries must be updated to enforce `WHERE workspace_id = ?`.

## AI Integration
The AI integration is abstracted via the `AIClient` interface.
- Current implementation uses `MockAIAdapter` by default.
- `OpenAIAdapter` is implemented but requires the `openai` library and `RAYNEOPS_AI_GATEWAY_API_KEY` to be configured in `.env`.
- To enable real AI, install the openai package and populate the environment variables.
