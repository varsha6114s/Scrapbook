-- Seed data for development environment
-- This file contains sample data for testing and development

-- Insert sample users (password is 'password123' hashed with bcrypt)
INSERT INTO users (id, email, password_hash, name, avatar_url) VALUES
  ('550e8400-e29b-41d4-a716-446655440001', 'demo@scrapbook.com', '$2b$10$rKvVJH8YnM8qGKxZ8qGKxZ8qGKxZ8qGKxZ8qGKxZ8qGKxZ8qGKxZ', 'Demo User', NULL),
  ('550e8400-e29b-41d4-a716-446655440002', 'alice@example.com', '$2b$10$rKvVJH8YnM8qGKxZ8qGKxZ8qGKxZ8qGKxZ8qGKxZ8qGKxZ8qGKxZ', 'Alice Johnson', NULL),
  ('550e8400-e29b-41d4-a716-446655440003', 'bob@example.com', '$2b$10$rKvVJH8YnM8qGKxZ8qGKxZ8qGKxZ8qGKxZ8qGKxZ8qGKxZ8qGKxZ', 'Bob Smith', NULL)
ON CONFLICT (email) DO NOTHING;

-- Insert sample projects
INSERT INTO projects (id, user_id, title, description, tags, cover_image_url, project_data, metadata) VALUES
  (
    '660e8400-e29b-41d4-a716-446655440001',
    '550e8400-e29b-41d4-a716-446655440001',
    'Summer Vacation 2024',
    'Memories from our beach trip',
    ARRAY['travel', 'summer', 'beach'],
    'https://example.com/cover1.jpg',
    '{"pages": [{"id": "page1", "order": 0, "width": 1200, "height": 1600, "backgroundColor": "#f0f0f0", "elements": []}], "version": 1}'::jsonb,
    '{"version": 1, "lastEditedPage": 0, "totalAssets": 0, "totalSize": 0, "viewCount": 0}'::jsonb
  ),
  (
    '660e8400-e29b-41d4-a716-446655440002',
    '550e8400-e29b-41d4-a716-446655440001',
    'Birthday Party',
    'Celebrating with friends',
    ARRAY['friends', 'celebration'],
    'https://example.com/cover2.jpg',
    '{"pages": [{"id": "page1", "order": 0, "width": 1200, "height": 1600, "backgroundColor": "#fff5f5", "elements": []}], "version": 1}'::jsonb,
    '{"version": 1, "lastEditedPage": 0, "totalAssets": 0, "totalSize": 0, "viewCount": 0}'::jsonb
  ),
  (
    '660e8400-e29b-41d4-a716-446655440003',
    '550e8400-e29b-41d4-a716-446655440002',
    'Art Portfolio',
    'My creative works',
    ARRAY['art', 'portfolio'],
    'https://example.com/cover3.jpg',
    '{"pages": [{"id": "page1", "order": 0, "width": 1200, "height": 1600, "backgroundColor": "#ffffff", "elements": []}], "version": 1}'::jsonb,
    '{"version": 1, "lastEditedPage": 0, "totalAssets": 0, "totalSize": 0, "viewCount": 0}'::jsonb
  )
ON CONFLICT (id) DO NOTHING;

-- Insert sample assets
INSERT INTO assets (id, user_id, project_id, filename, original_filename, mime_type, size_bytes, width, height, s3_key, s3_url, thumbnail_url) VALUES
  (
    '770e8400-e29b-41d4-a716-446655440001',
    '550e8400-e29b-41d4-a716-446655440001',
    '660e8400-e29b-41d4-a716-446655440001',
    'beach-photo-1.jpg',
    'IMG_1234.jpg',
    'image/jpeg',
    2048576,
    1920,
    1080,
    'assets/550e8400-e29b-41d4-a716-446655440001/beach-photo-1.jpg',
    'https://example.com/assets/beach-photo-1.jpg',
    'https://example.com/assets/beach-photo-1-thumb.jpg'
  ),
  (
    '770e8400-e29b-41d4-a716-446655440002',
    '550e8400-e29b-41d4-a716-446655440001',
    '660e8400-e29b-41d4-a716-446655440001',
    'sunset-photo.jpg',
    'IMG_5678.jpg',
    'image/jpeg',
    3145728,
    2560,
    1440,
    'assets/550e8400-e29b-41d4-a716-446655440001/sunset-photo.jpg',
    'https://example.com/assets/sunset-photo.jpg',
    'https://example.com/assets/sunset-photo-thumb.jpg'
  )
ON CONFLICT (id) DO NOTHING;

-- Insert sample versions
INSERT INTO versions (id, project_id, version_number, project_data, thumbnail_url) VALUES
  (
    '880e8400-e29b-41d4-a716-446655440001',
    '660e8400-e29b-41d4-a716-446655440001',
    1,
    '{"pages": [{"id": "page1", "order": 0, "width": 1200, "height": 1600, "backgroundColor": "#f0f0f0", "elements": []}], "version": 1}'::jsonb,
    'https://example.com/versions/version1-thumb.jpg'
  )
ON CONFLICT (project_id, version_number) DO NOTHING;

-- Insert sample shares
INSERT INTO shares (id, project_id, token, view_count) VALUES
  (
    '990e8400-e29b-41d4-a716-446655440001',
    '660e8400-e29b-41d4-a716-446655440001',
    'abc123xyz789',
    15
  )
ON CONFLICT (token) DO NOTHING;

-- Insert sample AI generations
INSERT INTO ai_generations (id, user_id, type, input_data, output_data, cost_credits) VALUES
  (
    'aa0e8400-e29b-41d4-a716-446655440001',
    '550e8400-e29b-41d4-a716-446655440001',
    'layout',
    '{"imageCount": 4, "theme": "beach"}'::jsonb,
    '{"layouts": [{"style": "polaroid", "positions": []}]}'::jsonb,
    0.05
  ),
  (
    'aa0e8400-e29b-41d4-a716-446655440002',
    '550e8400-e29b-41d4-a716-446655440001',
    'caption',
    '{"imageUrl": "https://example.com/photo.jpg", "tone": "aesthetic"}'::jsonb,
    '{"captions": ["Golden hour vibes", "Chasing sunsets"]}'::jsonb,
    0.02
  ),
  (
    'aa0e8400-e29b-41d4-a716-446655440003',
    '550e8400-e29b-41d4-a716-446655440002',
    'sticker',
    '{"theme": "nature", "style": "kawaii"}'::jsonb,
    '{"stickers": [{"url": "https://example.com/sticker1.png"}]}'::jsonb,
    0.10
  )
ON CONFLICT (id) DO NOTHING;

-- Display seed data summary
DO $$
BEGIN
  RAISE NOTICE 'Seed data inserted successfully!';
  RAISE NOTICE 'Users: %', (SELECT COUNT(*) FROM users);
  RAISE NOTICE 'Projects: %', (SELECT COUNT(*) FROM projects);
  RAISE NOTICE 'Assets: %', (SELECT COUNT(*) FROM assets);
  RAISE NOTICE 'Versions: %', (SELECT COUNT(*) FROM versions);
  RAISE NOTICE 'Shares: %', (SELECT COUNT(*) FROM shares);
  RAISE NOTICE 'AI Generations: %', (SELECT COUNT(*) FROM ai_generations);
END $$;
