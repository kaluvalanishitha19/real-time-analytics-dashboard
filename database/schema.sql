-- Real-Time Analytics Dashboard - PostgreSQL Schema
-- Tables store historical analytics data queried by REST APIs

CREATE TABLE IF NOT EXISTS metrics (
    id SERIAL PRIMARY KEY,
    date DATE NOT NULL UNIQUE,
    revenue NUMERIC(12, 2) NOT NULL DEFAULT 0,
    orders_count INTEGER NOT NULL DEFAULT 0,
    active_users INTEGER NOT NULL DEFAULT 0,
    conversion_rate NUMERIC(5, 2) NOT NULL DEFAULT 0,
    avg_order_value NUMERIC(10, 2) NOT NULL DEFAULT 0,
    pending_requests INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS orders (
    id SERIAL PRIMARY KEY,
    order_date TIMESTAMP WITH TIME ZONE NOT NULL,
    amount NUMERIC(10, 2) NOT NULL,
    status VARCHAR(50) NOT NULL DEFAULT 'completed',
    user_id INTEGER
);

CREATE INDEX IF NOT EXISTS idx_orders_order_date ON orders (order_date);

CREATE TABLE IF NOT EXISTS users_activity (
    id SERIAL PRIMARY KEY,
    recorded_at TIMESTAMP WITH TIME ZONE NOT NULL,
    active_users INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_users_activity_recorded_at ON users_activity (recorded_at);

CREATE TABLE IF NOT EXISTS traffic_sources (
    id SERIAL PRIMARY KEY,
    date DATE NOT NULL,
    source_name VARCHAR(100) NOT NULL,
    visit_count INTEGER NOT NULL DEFAULT 0,
    UNIQUE (date, source_name)
);

CREATE INDEX IF NOT EXISTS idx_traffic_sources_date ON traffic_sources (date);

CREATE TABLE IF NOT EXISTS activity_logs (
    id SERIAL PRIMARY KEY,
    event_type VARCHAR(100) NOT NULL,
    description TEXT NOT NULL,
    metadata JSONB,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_activity_logs_created_at ON activity_logs (created_at DESC);
