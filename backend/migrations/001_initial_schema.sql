-- AI-Powered Scrapbook Builder - Initial Database Schema
-- Version: 1.0.0
-- Description: Creates all tables, indexes, and constraints for the application

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Users table
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  name VARCHAR(255),
  avatar_url TEXT,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Create index on email for faster lookups
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);

-- Projects table
CREATE TABLE IF NOT EXISTS projects (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title VARCHAR(255) NOT NULL,
  description TEXT,
  tags TEXT[],
  cover_image_url TEXT,
  project_data JSONB NOT NULL,
  metadata JSONB,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  synced_at TIMESTAMP
);

-- Create indexes for projects
CREATE INDEX IF NOT EXISTS idx_user_projects ON projects(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_project_tags ON projects USING GIN(tags);
CREATE INDEX IF NOT EXISTS idx_project_data ON projects USING GIN(project_data);

-- Assets table
CREATE TABLE IF NOT EXISTS assets (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  project_id UUID REFERENCES projects(id) ON DELETE SET NULL,
  filename VARCHAR(255) NOT NULL,
  original_filename VARCHAR(255),
  mime_type VARCHAR(100),
  size_bytes BIGINT,
  width INTEGER,
  height INTEGER,
  s3_key TEXT NOT NULL,
  s3_url TEXT NOT NULL,
  thumbnail_url TEXT,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Create indexes for assets
CREATE INDEX IF NOT EXISTS idx_user_assets ON assets(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_project_assets ON assets(project_id);
CREATE INDEX IF NOT EXISTS idx_assets_s3_key ON assets(s3_key);

-- Versions table
CREATE TABLE IF NOT EXISTS versions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  version_number INTEGER NOT NULL,
  project_data JSONB NOT NULL,
  thumbnail_url TEXT,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Create indexes for versions
CREATE INDEX IF NOT EXISTS idx_project_versions ON versions(project_id, version_number DESC);
CREATE INDEX IF NOT EXISTS idx_versions_created ON versions(project_id, created_at DESC);

-- Shares table
CREATE TABLE IF NOT EXISTS shares (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  token VARCHAR(12) UNIQUE NOT NULL,
  view_count INTEGER DEFAULT 0,
  created_at TIMESTAMP DEFAULT NOW(),
  revoked_at TIMESTAMP
);

-- Create indexes for shares
CREATE INDEX IF NOT EXISTS idx_share_token ON shares(token);
CREATE INDEX IF NOT EXISTS idx_project_shares ON shares(project_id);
CREATE INDEX IF NOT EXISTS idx_active_shares ON shares(project_id) WHERE revoked_at IS NULL;

-- AI generations table (for tracking usage and costs)
CREATE TABLE IF NOT EXISTS ai_generations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  type VARCHAR(50) NOT NULL,
  input_data JSONB,
  output_data JSONB,
  cost_credits DECIMAL(10, 4),
  created_at TIMESTAMP DEFAULT NOW()
);

-- Create indexes for AI generations
CREATE INDEX IF NOT EXISTS idx_user_ai_usage ON ai_generations(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_ai_type ON ai_generations(type, created_at DESC);

-- Create updated_at trigger function
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Add trigger to users table
CREATE TRIGGER update_users_updated_at
  BEFORE UPDATE ON users
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Add trigger to projects table
CREATE TRIGGER update_projects_updated_at
  BEFORE UPDATE ON projects
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Add constraint to ensure version numbers are sequential
CREATE UNIQUE INDEX IF NOT EXISTS idx_unique_project_version ON versions(project_id, version_number);

-- Add check constraint for share token length
ALTER TABLE shares ADD CONSTRAINT check_token_length CHECK (LENGTH(token) = 12);

-- Add check constraint for AI generation types
ALTER TABLE ai_generations ADD CONSTRAINT check_ai_type 
  CHECK (type IN ('layout', 'caption', 'sticker', 'suggestion'));

-- Comments for documentation
COMMENT ON TABLE users IS 'Stores user account information';
COMMENT ON TABLE projects IS 'Stores scrapbook projects with full JSON data';
COMMENT ON TABLE assets IS 'Stores metadata for uploaded media files';
COMMENT ON TABLE versions IS 'Stores version history for projects';
COMMENT ON TABLE shares IS 'Stores shareable links for projects';
COMMENT ON TABLE ai_generations IS 'Tracks AI feature usage and costs';

COMMENT ON COLUMN projects.project_data IS 'Complete project JSON including pages and elements';
COMMENT ON COLUMN projects.metadata IS 'Project metadata like view count, last edited page, etc.';
COMMENT ON COLUMN versions.version_number IS 'Sequential version number starting from 1';
COMMENT ON COLUMN shares.token IS 'Random 12-character identifier for public URLs';
COMMENT ON COLUMN ai_generations.cost_credits IS 'Cost in credits for AI operation';
