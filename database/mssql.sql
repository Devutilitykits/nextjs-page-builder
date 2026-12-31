IF OBJECT_ID(N'duk_pages', N'U') IS NULL
CREATE TABLE duk_pages (
  id NVARCHAR(64) PRIMARY KEY,
  slug NVARCHAR(191) NOT NULL UNIQUE,
  title NVARCHAR(255) NOT NULL,
  status NVARCHAR(20) NOT NULL DEFAULT 'DRAFT',
  description NVARCHAR(500),
  header_layout_id NVARCHAR(64),
  footer_layout_id NVARCHAR(64),
  nodes NVARCHAR(MAX) NOT NULL,
  extra NVARCHAR(MAX),
  created_at DATETIME2(3) NOT NULL,
  updated_at DATETIME2(3) NOT NULL
);
IF OBJECT_ID(N'duk_documents', N'U') IS NULL
CREATE TABLE duk_documents (
  collection NVARCHAR(40) NOT NULL,
  id NVARCHAR(191) NOT NULL,
  data NVARCHAR(MAX) NOT NULL,
  created_at DATETIME2(3) NOT NULL,
  PRIMARY KEY (collection, id)
);
IF OBJECT_ID(N'duk_settings', N'U') IS NULL
CREATE TABLE duk_settings (
  setting_key NVARCHAR(191) PRIMARY KEY,
  setting_value NVARCHAR(MAX) NOT NULL
);
