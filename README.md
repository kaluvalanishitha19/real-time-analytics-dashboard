# Real-Time Analytics Dashboard

A production-style full-stack analytics dashboard that tracks live KPIs and trends through auto-updating charts.

[![Tech Stack](https://img.shields.io/badge/React-TypeScript-61DAFB?style=flat-square)](#tech-stack)
[![Tech Stack](https://img.shields.io/badge/FastAPI-Python-009688?style=flat-square)](#tech-stack)
[![Tech Stack](https://img.shields.io/badge/PostgreSQL-Database-336791?style=flat-square)](#tech-stack)

## Project Overview

This dashboard simulates a real-world analytics platform used by product and operations teams. It combines REST APIs for historical data with WebSocket streaming for live metric updates, giving users a responsive view of revenue, orders, active users, conversion rates, and traffic sources.

## Tech Stack

| Layer         | Technologies                                           |
| ------------- | ------------------------------------------------------ |
| **Frontend**  | React, TypeScript, Vite, Tailwind CSS, Recharts, Axios |
| **Backend**   | Python, FastAPI, Pydantic, SQLAlchemy (async), asyncpg |
| **Database**  | PostgreSQL                                             |
| **Real-Time** | WebSockets (`/ws/metrics`)                             |

## Features

- **KPI Summary Cards** – Total Revenue, Active Users, Orders, Conversion Rate, AOV, Pending Requests
- **Live Charts** – Line, bar, area, and pie charts powered by Recharts
- **Date Range Filtering** – Today, 7 days, 30 days, or custom range
- **CSV Export** – Download filtered dashboard data
- **WebSocket Updates** – Simulated live metric streaming every 3 seconds
- **Connection Status** – Connected / Disconnected / Error badge
- **Error Handling** – Loading, empty, API error, and invalid date range states

## Architecture

```
┌─────────────────┐     REST API      ┌─────────────────┐     SQL       ┌──────────────┐
│  React Frontend │ ◄──────────────► │  FastAPI Backend │ ◄───────────► │  PostgreSQL  │
│  (Vite + TS)    │     WebSocket     │  (async SQLA)    │               │              │
└─────────────────┘                   └─────────────────┘               └──────────────┘
```

### How Frontend Communicates with Backend

1. **REST (Axios)** – On load and when the date filter changes, the frontend calls:
   - `GET /api/metrics/summary`
   - `GET /api/metrics/trends`
   - `GET /api/metrics/traffic-sources`
   - `GET /api/metrics/recent-activity`
   - `GET /api/metrics/export`

2. **WebSocket** – A persistent connection to `/ws/metrics` receives JSON metric updates. The dashboard merges these into KPI cards and chart series without a full page reload.

3. **Vite Proxy** – In development, `/api` and `/ws` are proxied to `localhost:8000`.

### How WebSockets Work

- The backend accepts connections at `ws://localhost:8000/ws/metrics`
- Every 3 seconds, it reads the latest DB snapshot and applies small random fluctuations
- Clients parse JSON payloads and update KPI values and chart data points
- On disconnect, the frontend auto-reconnects (up to 10 attempts)

## Database Design

Tables in `database/schema.sql`:

| Table             | Purpose                                                   |
| ----------------- | --------------------------------------------------------- |
| `metrics`         | Daily KPI aggregates (revenue, orders, users, conversion) |
| `orders`          | Individual order records                                  |
| `users_activity`  | Point-in-time active user snapshots                       |
| `traffic_sources` | Visit counts by marketing channel                         |
| `activity_logs`   | Recent events for the activity table                      |

## Project Structure

```
RealTimeAnalytics Dashboard/
├── backend/
│   ├── app/
│   │   ├── main.py              # FastAPI entry point
│   │   ├── database.py          # Async SQLAlchemy setup
│   │   ├── models.py            # ORM models
│   │   ├── schemas.py           # Pydantic response models
│   │   ├── seed.py              # Sample data seeder
│   │   ├── routes/
│   │   │   ├── metrics.py       # REST endpoints
│   │   │   └── websocket.py     # WebSocket handler
│   │   ├── services/
│   │   │   └── metrics_service.py
│   │   └── utils/
│   │       └── date_helpers.py
│   └── requirements.txt
├── frontend/
│   └── src/
│       ├── components/          # Reusable UI components
│       ├── pages/               # Dashboard page
│       ├── hooks/               # Data + WebSocket hooks
│       ├── services/            # API client
│       ├── types/               # TypeScript interfaces
│       └── utils/               # Formatters
├── database/
│   └── schema.sql
├── docker-compose.yml
└── README.md
```

## Getting Started

### Prerequisites

- Node.js 18+
- Python 3.11+
- Docker (for PostgreSQL)

### 1. Start PostgreSQL

```bash
docker compose up -d
```

This starts PostgreSQL on port `5432` with:
- User: `analytics`
- Password: `analytics123`
- Database: `analytics_db`

### 2. Set Up & Run Backend

```bash
cd backend
python -m venv .venv
source .venv/bin/activate   # Windows: .venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env
python -m app.seed
uvicorn app.main:app --reload --port 8000
```

API docs: http://localhost:8000/docs

### 3. Seed PostgreSQL Data

The seed script creates 31 days of sample analytics data:

```bash
cd backend
python -m app.seed
```

### 4. Run Frontend

```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:5173

## API Endpoints

| Method | Endpoint                       | Description             |
| ------ | ------------------------------ | ----------------------- |
| GET    | `/api/health`                  | Health check            |
| GET    | `/api/metrics/summary`         | KPI cards with change %  |
| GET    | `/api/metrics/trends`          | Time-series chart data  |
| GET    | `/api/metrics/traffic-sources` | Pie chart data          |
| GET    | `/api/metrics/recent-activity` | Activity log table      |
| GET    | `/api/metrics/export`          | CSV download            |
| WS     | `/ws/metrics`                  | Live metric stream      |

**Query parameters:** `range=today|7d|30d|custom`, `start_date`, `end_date`

## Design Notes

- **WebSockets over polling** – Polling adds latency and unnecessary server load; WebSockets push updates instantly for a live dashboard feel.
- **Async SQLAlchemy** – FastAPI is async-native, so async DB drivers keep the event loop from blocking under concurrent requests.
- **Date range handling** – Preset ranges map to SQL `WHERE date BETWEEN start AND end` queries; comparison periods enable the KPI change-percentage calculations.
- **Component architecture** – Presentational components (charts, cards) are kept separate from data-fetching hooks (`useDashboardData`, `useWebSocketMetrics`).

## License

MIT
