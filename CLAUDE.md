# TransitPulse
Source of truth: docs/SCOPE.md (edited in this repo first; copy changes to Notion afterwards). Read it before any task.
Stack: Node 20, TypeScript, Express, PostgreSQL 16 + PostGIS, Socket.IO, Zod, Vitest.

## Scope rules
- Nagpur network. Passenger + Driver apps only. No admin dashboard.
- Only confirmed decisions are requirements. Proposals are not.
- Never invent stop names, coordinates, routes or timings. Unknown = NULL.
- Routes 3 and 6 have no stop lists: do not seed or invent them.
- Do not merge similar stop names until verified.
- If a task needs a decision listed under "Decisions still needed", stop and ask me.
- Do not change the schema without telling me which SCOPE.md section it affects.

## Engineering rules
- Never read, print or commit .env. Use .env.example for config names.
- Layering: routes -> service (rules) -> repository (SQL only).
- GPS ingestion stays idempotent on (trip_id, client_event_id).
- An older GPS point must never overwrite a newer latest position.
- Run `npm test` in /server before saying anything is done.

## Commands (run in /server)
npm run migrate | npm run seed | npm run dev | npm test | npm run simulate -- D001
