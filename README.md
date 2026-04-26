# mis-call-sync

A small **Node.js 22 + TypeScript** service that wraps the [MIS](https://apps.apimis.co.in) call APIs behind a simple **JSON REST API**. Integrators send JSON instead of form-data, and your **API key stays on the server**—clients never need to handle `clientApiKey`.

## What it does

| MIS endpoint (upstream) | This service |
|-------------------------|--------------|
| `POST /api/getAllCallRecords` (form-data) | `POST /v1/call-records` (JSON) |
| `POST /api/get-call-recording` (form-data) | `POST /v1/call-recording` (JSON) |

The service forwards requests to MIS using the same form-data contract upstream expects, then returns the MIS JSON response to your callers.

## Requirements

- **Node.js 22+** (see `.nvmrc`)
- **pnpm** (see `packageManager` in `package.json`)

## Quick start

```bash
# Install dependencies
pnpm install

# Configure environment
cp .env.example .env
# Edit .env and set MIS_CLIENT_API_KEY

# Development (hot reload)
pnpm dev

# Production build
pnpm build
pnpm start
```

On startup you should see:

```
mis-call-sync listening on http://localhost:3000
```

Check health: `GET http://localhost:3000/health`

## Environment variables

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `MIS_CLIENT_API_KEY` | Yes | — | Your MIS `clientApiKey` (server-side only) |
| `MIS_BASE_URL` | No | `https://apps.apimis.co.in` | MIS API base URL |
| `PORT` | No | `3000` | Port for this service |

Copy `.env.example` to `.env` for local development. **`pnpm dev`** loads `.env` automatically. For production, set variables in your host or process manager.

> **Security:** Never commit `.env` or expose `MIS_CLIENT_API_KEY` to browsers or public clients. Only this server should hold the key.

## Public API

All endpoints accept and return **JSON** unless noted.

### `GET /health`

Liveness check.

**Response**

```json
{ "ok": true, "service": "mis-call-sync" }
```

---

### `POST /v1/call-records`

Fetches call logs for a mobile number in a date range (maps to MIS `getAllCallRecords`).

**Request body**

| Field | Type | Format | Example |
|-------|------|--------|---------|
| `fromDate` | string | `DD-MM-YYYY` | `23-09-2025` |
| `toDate` | string | `DD-MM-YYYY` | `01-10-2025` |
| `mobileNumber` | string | 10–15 digits | `9999999999` |

**Example**

```bash
curl -X POST http://localhost:3000/v1/call-records \
  -H "Content-Type: application/json" \
  -d '{
    "fromDate": "23-09-2025",
    "toDate": "01-10-2025",
    "mobileNumber": "9999999999"
  }'
```

**Success response** (shape from MIS)

```json
{
  "success": true,
  "data": [
    {
      "userId": 1245455,
      "userName": "ABC",
      "customerName": "Rahul",
      "customerMobile": 919999999999,
      "callDate": "06-03-2026 23:11",
      "mainUniqueId": "1772818904000_30497",
      "callDuration": 33,
      "callType": "Lead Call",
      "direction": "INCOMING",
      "callStatus": "Rejected",
      "callRecording": true
    }
  ]
}
```

Use `mainUniqueId` from a record when requesting a recording.

---

### `POST /v1/call-recording`

Returns a recording URL for a call (maps to MIS `get-call-recording`).

**Request body**

| Field | Type | Description |
|-------|------|-------------|
| `mainUniqueId` | string | From a call record, e.g. `1772818904000_30497` |

**Example**

```bash
curl -X POST http://localhost:3000/v1/call-recording \
  -H "Content-Type: application/json" \
  -d '{ "mainUniqueId": "1772818904000_30497" }'
```

**Success response**

```json
{
  "success": true,
  "mainUniqueId": "1772818904000_30497",
  "recordingUrl": "https://www.apps.apimis.co.in/cd/1768486413513.m4a"
}
```

## Errors

Validation errors (bad date format, missing fields) return **400**:

```json
{ "success": false, "error": "fromDate must be DD-MM-YYYY" }
```

MIS upstream failures return **502**:

```json
{
  "success": false,
  "error": "MIS getAllCallRecords returned success: false",
  "details": { }
}
```

## Next.js Server Actions

For **Next.js App Router** apps, copy the single-file example:

**[`examples/nextjs-server-actions.ts`](./examples/nextjs-server-actions.ts)**

It includes typed server actions (`getCallRecords`, `getCallRecording`, `checkMisCallSyncHealth`) that call this service. Add to your Next.js `.env.local`:

```env
MIS_CALL_SYNC_URL=http://localhost:3000
```

Your MIS API key stays on the **mis-call-sync** server only—not in the Next.js app.

## Project structure

```
examples/
└── nextjs-server-actions.ts   # Copy into Next.js app/actions/
src/
├── index.ts              # HTTP server entry
├── config.ts             # Environment config
├── validation.ts         # Request validation
├── api/
│   ├── app.ts            # Routes (/health, /v1/*)
│   └── routes/           # Public HTTP handlers
├── mis/
│   ├── http.ts           # Form-data POST helper
│   ├── getAllCallRecords.ts
│   └── getCallRecording.ts
└── types/
    └── mis.ts            # MIS request/response types
```

## Scripts

| Command | Description |
|---------|-------------|
| `pnpm dev` | Run with hot reload (`tsx` + `.env`) |
| `pnpm build` | Compile TypeScript to `dist/` |
| `pnpm start` | Run compiled app |
| `pnpm typecheck` | Type-check without emitting |

## License

ISC
