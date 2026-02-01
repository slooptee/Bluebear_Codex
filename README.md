# Bluebear Codex

An accurate, source-traceable Bible codex with fast search and graph visualizations.

Built by [Bluebear Studios LLC](https://thebluebearstudios.com).

## Features

- 📖 **Text Reading** - Book/chapter navigation with verse references
- 🔍 **Full-Text Search** - Fast search with filters and highlighting (powered by Meilisearch)
- 🔗 **Cross-Reference Graph** - Interactive constellation view of verse connections
- 📜 **Source Provenance** - Every verse traced back to its licensed source

## Tech Stack

- **Frontend**: Next.js 14, React, Cytoscape.js
- **Backend**: Express, TypeScript, Prisma ORM
- **Database**: PostgreSQL
- **Search**: Meilisearch
- **Monorepo**: npm workspaces

## Project Structure

```
bluebear-codex/
├── apps/
│   ├── api/          # Express API server
│   └── web/          # Next.js frontend
├── packages/
│   └── shared/       # Shared types and constants
├── data/             # Sample data files
└── docker-compose.yml
```

## Quick Start

### Prerequisites

- Node.js 18+
- Docker and Docker Compose
- npm 9+

### 1. Clone and Install

```bash
git clone https://github.com/bluebear-studios/bluebear-codex.git
cd bluebear-codex
npm install
```

### 2. Start Services

```bash
docker-compose up -d
```

This starts:
- PostgreSQL on port 5432
- Meilisearch on port 7700

### 3. Configure Environment

```bash
# API configuration
cp apps/api/.env.example apps/api/.env

# Web configuration
cp apps/web/.env.example apps/web/.env
```

### 4. Setup Database

```bash
# Generate Prisma client
npm run db:generate

# Run migrations
npm run db:migrate
```

### 5. Ingest Sample Data

```bash
# Ingest sample WEB verses
npm run ingest -- --file data/sample-web.jsonl --type verses --translation WEB

# Ingest cross-references
npm run ingest -- --file data/sample-crossrefs.jsonl --type crossrefs
```

### 6. Run Development Servers

```bash
# Run both API and Web
npm run dev

# Or run separately:
npm run dev:api  # API on http://localhost:3001
npm run dev:web  # Web on http://localhost:3000
```

Open [http://localhost:3000](http://localhost:3000) to see the app.

## Environment Variables

### API (`apps/api/.env`)

| Variable | Description | Default |
|----------|-------------|---------|
| `DATABASE_URL` | PostgreSQL connection string | `postgresql://codex:codex_dev_password@localhost:5432/bluebear_codex` |
| `MEILISEARCH_HOST` | Meilisearch URL | `http://localhost:7700` |
| `MEILISEARCH_API_KEY` | Meilisearch API key | `codex_meili_dev_key` |
| `PORT` | API server port | `3001` |
| `CORS_ORIGINS` | Allowed origins (comma-separated) | `http://localhost:3000` |

### Web (`apps/web/.env`)

| Variable | Description | Default |
|----------|-------------|---------|
| `NEXT_PUBLIC_API_URL` | API base URL | `http://localhost:3001` |

## Ingestion Format

### Verses (JSON Lines)

```jsonl
{"_source":{"name":"World English Bible","license":"Public Domain","url":"https://worldenglish.bible/"}}
{"book":"GEN","chapter":1,"verse":1,"text":"In the beginning, God created the heavens and the earth."}
{"book":"GEN","chapter":1,"verse":2,"text":"The earth was formless and empty..."}
```

### Cross-References (JSON Lines)

```jsonl
{"fromRef":"GEN.1.1","toRef":"JHN.1.1","weight":0.95,"type":"parallel"}
{"fromRef":"GEN.1.3","toRef":"2CO.4.6","weight":0.75,"type":"quotation"}
```

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/health` | Health check |
| GET | `/translations` | List all translations |
| GET | `/translations/:code` | Get translation details |
| GET | `/verses/:ref` | Get verse by reference (e.g., `GEN.1.1`) |
| GET | `/verses/chapter/:book/:chapter` | Get all verses in a chapter |
| GET | `/search?q=...` | Search verses |
| GET | `/graph/:ref?depth=&minWeight=` | Get cross-reference graph |

## Scripts

```bash
npm run dev          # Start all dev servers
npm run build        # Build all packages
npm run lint         # Run ESLint
npm run format       # Format with Prettier
npm run typecheck    # TypeScript check
npm run test         # Run tests
npm run db:migrate   # Run database migrations
npm run db:studio    # Open Prisma Studio
npm run ingest       # Run data ingestion CLI
```

## License

MIT - Bluebear Studios LLC

---

**Data Sources**: This project only uses public domain Bible translations:
- World English Bible (WEB) - Public Domain
- King James Version (KJV) - Public Domain
