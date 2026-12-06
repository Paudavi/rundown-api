# rundown-api

Small API that manages a newscast rundown (ordered stories with DRAFT / READY / ON_AIR status),
built to show a full testing strategy in TypeScript.

## Test strategy
| Layer | Tool | What it covers |
| --- | --- | --- |
| Unit | Vitest | Business rules: slot limit, reorder, single ON_AIR story |
| Integration | Supertest | HTTP contract: 201 / 400 / 404 / 409 |
| E2E | Playwright | A producer marks a story as READY in the UI |
| CI | GitHub Actions | Typecheck + all layers on every push and PR |

## Run it
npm install
npm test
npx playwright install chromium && npm run test:e2e
