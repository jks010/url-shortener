CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

CREATE TABLE urls (
    uuid        UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    long_url    VARCHAR(2048) NOT NULL UNIQUE,
    short_url   VARCHAR(16) NOT NULL UNIQUE,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
 
CREATE INDEX idx_urls_short_url ON urls (short_url);
CREATE INDEX idx_urls_long_url ON urls (long_url);
