# Scruffy TODO Lab

A deliberately small TypeScript TODO API used to exercise Scruffy's live GitHub
review gates. This is a private, disposable test repository—not a production
application.

## Run locally

```bash
npm install
npm run typecheck
npm test
npm run build
npm start
```

The API listens on port `3000` by default:

- `GET /healthz`
- `GET /todos`
- `POST /todos` with `{ "title": "..." }`
- `PATCH /todos/:id/toggle`
- `DELETE /todos/:id`

## Scruffy experiment

The baseline is intentionally clean. Controlled branches may later introduce a
known defect to test poison reporting and the nightly issue/fix lifecycle. All
Scruffy checks remain non-required, and generated fixes are reviewed before
merge.
