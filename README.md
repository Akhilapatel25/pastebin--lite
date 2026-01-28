# Pastebin Lite

A lightweight Pastebin-like application built with Next.js. Create text pastes with optional TTL (time-to-live) and view count limits, and share them via unique URLs.

## Features

- **Create Pastes**: Submit text content and receive a shareable URL
- **Time-based Expiration**: Optional TTL (in seconds) after which pastes become unavailable
- **View Limits**: Optional maximum view count after which pastes become unavailable
- **Combined Constraints**: Pastes can have both TTL and view limits; they expire when either constraint triggers
- **Serverless-safe**: No in-memory state; fully compatible with serverless deployments
- **XSS Protection**: Content is safely escaped when rendered

## Persistence Layer

This application uses **Upstash Redis** for persistent storage. Upstash Redis provides:

- Durable storage that survives across requests
- Automatic scaling for serverless environments
- Built-in TTL support for automatic key expiration
- Low-latency reads and writes
- HTTP-based REST API perfect for serverless/edge

The application also supports Vercel KV environment variables for backwards compatibility.

## API Endpoints

### Health Check
```
GET /api/healthz
```
Returns `{ "ok": true }` with HTTP 200 if the service is healthy.

### Create Paste
```
POST /api/pastes
Content-Type: application/json

{
  "content": "string (required)",
  "ttl_seconds": number (optional, >= 1),
  "max_views": number (optional, >= 1)
}
```
Returns:
```json
{
  "id": "string",
  "url": "https://your-app.vercel.app/p/<id>"
}
```

### Fetch Paste (API)
```
GET /api/pastes/:id
```
Returns:
```json
{
  "content": "string",
  "remaining_views": number | null,
  "expires_at": "ISO_DATE_STRING" | null
}
```
- Each successful fetch counts as one view
- Returns HTTP 404 if paste is not found, expired, or view limit exceeded

### View Paste (HTML)
```
GET /p/:id
```
Returns an HTML page displaying the paste content.

## Running Locally

### Prerequisites

- Node.js 18+ 
- npm or yarn
- An Upstash Redis instance (free tier available)

### Setup

1. **Clone the repository**
   ```bash
   git clone <repo-url>
   cd pastebin-lite
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure environment variables**
   
   Create a `.env.local` file with your Upstash Redis credentials:
   ```env
   UPSTASH_REDIS_REST_URL=https://your-redis-instance.upstash.io
   UPSTASH_REDIS_REST_TOKEN=your-token
   ```
   
   You can get these values from [Upstash Console](https://console.upstash.com) after creating a Redis database.

   Alternatively, if using Vercel KV (legacy):
   ```env
   KV_REST_API_URL=your-kv-rest-api-url
   KV_REST_API_TOKEN=your-kv-rest-api-token
   ```

4. **Run the development server**
   ```bash
   npm run dev
   ```

5. **Open the app**
   
   Visit [http://localhost:3000](http://localhost:3000)

## Deployment to Vercel

1. Push your code to GitHub/GitLab/Bitbucket
2. Import the project in Vercel
3. Add Upstash Redis integration from Vercel Marketplace (Storage → Browse Marketplace → Upstash)
4. Link the Redis store to your project
5. Deploy!

Environment variables are automatically configured when you link an Upstash Redis store.

## Test Mode

For automated testing, set `TEST_MODE=1` environment variable. This enables:

- Reading `x-test-now-ms` header to override the current time for TTL calculations
- If the header is missing, falls back to system time

Example:
```bash
curl -H "x-test-now-ms: 1700000000000" https://your-app.vercel.app/api/pastes/abc123
```

## Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Storage**: Upstash Redis (HTTP-based)
- **Deployment**: Vercel
- **Styling**: CSS (custom)

## Project Structure

```
├── app/
│   ├── api/
│   │   ├── healthz/
│   │   │   └── route.ts       # Health check endpoint
│   │   └── pastes/
│   │       ├── route.ts       # POST /api/pastes
│   │       └── [id]/
│   │           └── route.ts   # GET /api/pastes/:id
│   ├── p/
│   │   └── [id]/
│   │       ├── page.tsx       # Paste view page
│   │       └── not-found.tsx  # 404 page for pastes
│   ├── globals.css
│   ├── layout.tsx
│   └── page.tsx               # Home page (create paste)
├── lib/
│   ├── storage.ts             # Upstash Redis storage utilities
│   └── utils.ts               # Helper functions
├── package.json
├── tsconfig.json
└── README.md
```
