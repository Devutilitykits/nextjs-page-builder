CREATE TABLE IF NOT EXISTS duk_pages (
  id VARCHAR(64) PRIMARY KEY,
  slug VARCHAR(191) NOT NULL UNIQUE,
  title VARCHAR(255) NOT NULL,
  status VARCHAR(20) NOT NULL DEFAULT 'DRAFT',
  description VARCHAR(500),
  header_layout_id VARCHAR(64),
  footer_layout_id VARCHAR(64),
  nodes TEXT NOT NULL,
  extra TEXT,
  created_at TIMESTAMPTZ NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL
);
CREATE TABLE IF NOT EXISTS duk_documents (
  collection VARCHAR(40) NOT NULL,
  id VARCHAR(191) NOT NULL,
  data TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL,
  PRIMARY KEY (collection, id)
);
CREATE TABLE IF NOT EXISTS duk_settings (
  setting_key VARCHAR(191) PRIMARY KEY,
  setting_value TEXT NOT NULL
);
