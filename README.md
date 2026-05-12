# URL Shortener

A URL shortening service built with NestJS and Fastify. Accepts long URLs, returns base62-encoded short codes, and redirects on visit.

## Tech Stack

- **NestJS**
- **PostgreSQL 17**
- **TypeORM**

## Getting Started

### Prerequisites

- Node.js 20+
- pnpm
- Docker (for Postgres)

### Setup

```bash
cp .env.example .env
# set Postgres credentials

docker compose up -d
pnpm install
pnpm start:dev
```

The server starts on `http://localhost:3000` by default. Set `PORT` in `.env` to change it.

## API

### Shorten a URL

```
POST /urls
Content-Type: application/json

{ "url": "https://example.com/some/url/path" }
```

Returns the short code. Submitting the same URL again returns the existing short code.

### Redirect

```
GET /r/:shortCode
```

301 redirect to the original URL.

### CRUD

```
GET    /urls              # list (supports ?take=20&skip=0)
GET    /urls/:uuid        # get by id
PATCH  /urls/:uuid        # update the long URL
DELETE /urls/:uuid        # delete
```

## Roadmap

- **Analytics**
- **Authentication**
- **Custom aliases** — user-defined short codes
- **TTL / expiration** — auto-expire short URLs after a configurable duration