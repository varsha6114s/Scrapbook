-- Sample scrapbook projects with rich content
-- This migration adds comprehensive sample data for demonstration purposes

-- Sample Project 1: Summer Beach Vacation
INSERT INTO projects (id, user_id, title, description, tags, cover_image_url, project_data, metadata) VALUES
  (
    '660e8400-e29b-41d4-a716-446655440011',
    '550e8400-e29b-41d4-a716-446655440001',
    'Summer Beach Vacation',
    'Unforgettable memories from our coastal getaway',
    ARRAY['travel', 'summer', 'beach', 'vacation'],
    'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800',
    '{
      "pages": [
        {
          "id": "page-beach-1",
          "order": 0,
          "width": 1200,
          "height": 1600,
          "backgroundColor": "#e0f2fe",
          "elements": [
            {
              "id": "text-1",
              "type": "text",
              "x": 100,
              "y": 80,
              "width": 400,
              "height": 72,
              "rotation": 0,
              "zIndex": 1,
              "opacity": 1,
              "locked": false,
              "properties": {
                "content": "Summer Vibes 2024",
                "fontFamily": "Arial",
                "fontSize": 48,
                "fontWeight": "bold",
                "color": "#0369a1",
                "align": "left",
                "lineHeight": 1.2
              }
            },
            {
              "id": "text-2",
              "type": "text",
              "x": 100,
              "y": 150,
              "width": 400,
              "height": 36,
              "rotation": 0,
              "zIndex": 1,
              "opacity": 1,
              "locked": false,
              "properties": {
                "content": "Beach memories that last forever",
                "fontFamily": "Arial",
                "fontSize": 24,
                "fontWeight": "normal",
                "color": "#0c4a6e",
                "align": "left",
                "lineHeight": 1.2
              }
            },
            {
              "id": "img-1",
              "type": "image",
              "x": 150,
              "y": 250,
              "width": 400,
              "height": 300,
              "rotation": -2,
              "zIndex": 2,
              "opacity": 1,
              "locked": false,
              "animation": {
                "type": "fade",
                "duration": 1,
                "delay": 0,
                "easing": "ease-in-out",
                "trigger": "load"
              },
              "properties": {
                "assetId": "asset-beach-1",
                "url": "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800",
                "filters": {
                  "brightness": 0,
                  "contrast": 0,
                  "saturation": 0,
                  "blur": 0,
                  "preset": "none"
                }
              }
            }
          ]
        }
      ],
      "version": 1
    }'::jsonb,
    '{"version": 1, "lastEditedPage": 0, "totalAssets": 4, "totalSize": 8192000, "viewCount": 0}'::jsonb
  )
ON CONFLICT (id) DO NOTHING;

-- Sample Project 2: Birthday Celebration
INSERT INTO projects (id, user_id, title, description, tags, cover_image_url, project_data, metadata) VALUES
  (
    '660e8400-e29b-41d4-a716-446655440012',
    '550e8400-e29b-41d4-a716-446655440001',
    'Birthday Bash 2024',
    'Celebrating another year with the best people',
    ARRAY['friends', 'celebration', 'birthday', 'party'],
    'https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=800',
    '{
      "pages": [
        {
          "id": "page-birthday-1",
          "order": 0,
          "width": 1200,
          "height": 1600,
          "backgroundColor": "#fce7f3",
          "elements": [
            {
              "id": "text-birthday-1",
              "type": "text",
              "x": 150,
              "y": 100,
              "width": 400,
              "height": 78,
              "rotation": 0,
              "zIndex": 1,
              "opacity": 1,
              "locked": false,
              "properties": {
                "content": "Happy Birthday! 🎉",
                "fontFamily": "Arial",
                "fontSize": 52,
                "fontWeight": "bold",
                "color": "#be185d",
                "align": "left",
                "lineHeight": 1.2
              }
            },
            {
              "id": "img-birthday-1",
              "type": "image",
              "x": 100,
              "y": 250,
              "width": 450,
              "height": 400,
              "rotation": -3,
              "zIndex": 2,
              "opacity": 1,
              "locked": false,
              "animation": {
                "type": "bounce",
                "duration": 1.5,
                "delay": 0,
                "easing": "ease-out",
                "trigger": "load"
              },
              "properties": {
                "assetId": "asset-birthday-1",
                "url": "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=800",
                "filters": {
                  "brightness": 0,
                  "contrast": 0,
                  "saturation": 0,
                  "blur": 0,
                  "preset": "none"
                }
              }
            },
            {
              "id": "sticker-cake",
              "type": "sticker",
              "x": 80,
              "y": 220,
              "width": 90,
              "height": 90,
              "rotation": -10,
              "zIndex": 10,
              "opacity": 1,
              "locked": false,
              "properties": {
                "emoji": "🎂"
              }
            }
          ]
        }
      ],
      "version": 1
    }'::jsonb,
    '{"version": 1, "lastEditedPage": 0, "totalAssets": 2, "totalSize": 4096000, "viewCount": 0}'::jsonb
  )
ON CONFLICT (id) DO NOTHING;

-- Sample Project 3: Art Portfolio
INSERT INTO projects (id, user_id, title, description, tags, cover_image_url, project_data, metadata) VALUES
  (
    '660e8400-e29b-41d4-a716-446655440013',
    '550e8400-e29b-41d4-a716-446655440001',
    'Art Portfolio 2024',
    'Showcasing my creative works and artistic journey',
    ARRAY['art', 'portfolio', 'creative', 'design'],
    'https://images.unsplash.com/photo-1460661419201-fd4cecdf8a8b?w=800',
    '{
      "pages": [
        {
          "id": "page-art-1",
          "order": 0,
          "width": 1200,
          "height": 1600,
          "backgroundColor": "#f5f5f5",
          "elements": [
            {
              "id": "text-art-1",
              "type": "text",
              "x": 100,
              "y": 80,
              "width": 400,
              "height": 69,
              "rotation": 0,
              "zIndex": 1,
              "opacity": 1,
              "locked": false,
              "properties": {
                "content": "My Creative Journey",
                "fontFamily": "Arial",
                "fontSize": 46,
                "fontWeight": "bold",
                "color": "#1f2937",
                "align": "left",
                "lineHeight": 1.2
              }
            },
            {
              "id": "img-art-1",
              "type": "image",
              "x": 150,
              "y": 250,
              "width": 400,
              "height": 500,
              "rotation": 0,
              "zIndex": 2,
              "opacity": 1,
              "locked": false,
              "properties": {
                "assetId": "asset-art-1",
                "url": "https://images.unsplash.com/photo-1460661419201-fd4cecdf8a8b?w=800",
                "filters": {
                  "brightness": 0,
                  "contrast": 0,
                  "saturation": 0,
                  "blur": 0,
                  "preset": "none"
                }
              }
            }
          ]
        }
      ],
      "version": 1
    }'::jsonb,
    '{"version": 1, "lastEditedPage": 0, "totalAssets": 5, "totalSize": 10240000, "viewCount": 0}'::jsonb
  )
ON CONFLICT (id) DO NOTHING;

-- Sample Project 4: Nature Photography
INSERT INTO projects (id, user_id, title, description, tags, cover_image_url, project_data, metadata) VALUES
  (
    '660e8400-e29b-41d4-a716-446655440014',
    '550e8400-e29b-41d4-a716-446655440001',
    'Nature Photography Collection',
    'Capturing the beauty of the natural world',
    ARRAY['nature', 'photography', 'outdoors', 'landscape'],
    'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=800',
    '{
      "pages": [
        {
          "id": "page-nature-1",
          "order": 0,
          "width": 1200,
          "height": 1600,
          "backgroundColor": "#ecfccb",
          "elements": [
            {
              "id": "text-nature-1",
              "type": "text",
              "x": 150,
              "y": 100,
              "width": 400,
              "height": 75,
              "rotation": 0,
              "zIndex": 1,
              "opacity": 1,
              "locked": false,
              "properties": {
                "content": "Into the Wild",
                "fontFamily": "Arial",
                "fontSize": 50,
                "fontWeight": "bold",
                "color": "#365314",
                "align": "left",
                "lineHeight": 1.2
              }
            },
            {
              "id": "img-nature-1",
              "type": "image",
              "x": 100,
              "y": 250,
              "width": 1000,
              "height": 700,
              "rotation": 0,
              "zIndex": 2,
              "opacity": 1,
              "locked": false,
              "animation": {
                "type": "fade",
                "duration": 1.5,
                "delay": 0,
                "easing": "ease-in",
                "trigger": "load"
              },
              "properties": {
                "assetId": "asset-nature-1",
                "url": "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=800",
                "filters": {
                  "brightness": 0,
                  "contrast": 0,
                  "saturation": 0,
                  "blur": 0,
                  "preset": "none"
                }
              }
            }
          ]
        }
      ],
      "version": 1
    }'::jsonb,
    '{"version": 1, "lastEditedPage": 0, "totalAssets": 3, "totalSize": 7168000, "viewCount": 0}'::jsonb
  )
ON CONFLICT (id) DO NOTHING;

-- Sample Project 5: Food Adventures
INSERT INTO projects (id, user_id, title, description, tags, cover_image_url, project_data, metadata) VALUES
  (
    '660e8400-e29b-41d4-a716-446655440015',
    '550e8400-e29b-41d4-a716-446655440001',
    'Culinary Journey',
    'A delicious collection of food experiences',
    ARRAY['food', 'cooking', 'restaurant', 'moodboard'],
    'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=800',
    '{
      "pages": [
        {
          "id": "page-food-1",
          "order": 0,
          "width": 1200,
          "height": 1600,
          "backgroundColor": "#fff7ed",
          "elements": [
            {
              "id": "text-food-1",
              "type": "text",
              "x": 150,
              "y": 100,
              "width": 400,
              "height": 72,
              "rotation": 0,
              "zIndex": 1,
              "opacity": 1,
              "locked": false,
              "properties": {
                "content": "Foodie Adventures",
                "fontFamily": "Arial",
                "fontSize": 48,
                "fontWeight": "bold",
                "color": "#9a3412",
                "align": "left",
                "lineHeight": 1.2
              }
            },
            {
              "id": "img-food-1",
              "type": "image",
              "x": 200,
              "y": 280,
              "width": 800,
              "height": 600,
              "rotation": 0,
              "zIndex": 2,
              "opacity": 1,
              "locked": false,
              "animation": {
                "type": "sparkle",
                "duration": 2,
                "delay": 0,
                "easing": "ease-in-out",
                "trigger": "load"
              },
              "properties": {
                "assetId": "asset-food-1",
                "url": "https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=800",
                "filters": {
                  "brightness": 0,
                  "contrast": 0,
                  "saturation": 0,
                  "blur": 0,
                  "preset": "none"
                }
              }
            },
            {
              "id": "sticker-pizza",
              "type": "sticker",
              "x": 120,
              "y": 250,
              "width": 80,
              "height": 80,
              "rotation": 12,
              "zIndex": 10,
              "opacity": 1,
              "locked": false,
              "properties": {
                "emoji": "🍕"
              }
            }
          ]
        }
      ],
      "version": 1
    }'::jsonb,
    '{"version": 1, "lastEditedPage": 0, "totalAssets": 2, "totalSize": 5120000, "viewCount": 0}'::jsonb
  )
ON CONFLICT (id) DO NOTHING;

-- Sample Project 6: World Travel Memories (Multi-page)
INSERT INTO projects (id, user_id, title, description, tags, cover_image_url, project_data, metadata) VALUES
  (
    '660e8400-e29b-41d4-a716-446655440016',
    '550e8400-e29b-41d4-a716-446655440001',
    'World Travel Memories',
    'Adventures from around the globe',
    ARRAY['travel', 'adventure', 'wanderlust', 'vacation'],
    'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800',
    '{
      "pages": [
        {
          "id": "page-travel-1",
          "order": 0,
          "width": 1200,
          "height": 1600,
          "backgroundColor": "#fef9c3",
          "elements": [
            {
              "id": "text-travel-1",
              "type": "text",
              "x": 150,
              "y": 120,
              "width": 400,
              "height": 78,
              "rotation": 0,
              "zIndex": 1,
              "opacity": 1,
              "locked": false,
              "properties": {
                "content": "Around the World",
                "fontFamily": "Arial",
                "fontSize": 52,
                "fontWeight": "bold",
                "color": "#713f12",
                "align": "left",
                "lineHeight": 1.2
              }
            },
            {
              "id": "img-travel-1",
              "type": "image",
              "x": 150,
              "y": 250,
              "width": 900,
              "height": 650,
              "rotation": 0,
              "zIndex": 2,
              "opacity": 1,
              "locked": false,
              "properties": {
                "assetId": "asset-travel-1",
                "url": "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800",
                "filters": {
                  "brightness": 0,
                  "contrast": 0,
                  "saturation": 0,
                  "blur": 0,
                  "preset": "none"
                }
              }
            }
          ]
        },
        {
          "id": "page-travel-2",
          "order": 1,
          "width": 1200,
          "height": 1600,
          "backgroundColor": "#e0e7ff",
          "elements": [
            {
              "id": "text-travel-2",
              "type": "text",
              "x": 150,
              "y": 100,
              "width": 400,
              "height": 60,
              "rotation": 0,
              "zIndex": 1,
              "opacity": 1,
              "locked": false,
              "properties": {
                "content": "European Adventures",
                "fontFamily": "Arial",
                "fontSize": 40,
                "fontWeight": "bold",
                "color": "#3730a3",
                "align": "left",
                "lineHeight": 1.2
              }
            }
          ]
        }
      ],
      "version": 1
    }'::jsonb,
    '{"version": 1, "lastEditedPage": 0, "totalAssets": 6, "totalSize": 12288000, "viewCount": 0}'::jsonb
  )
ON CONFLICT (id) DO NOTHING;

-- Sample Project 7: Squad Goals
INSERT INTO projects (id, user_id, title, description, tags, cover_image_url, project_data, metadata) VALUES
  (
    '660e8400-e29b-41d4-a716-446655440017',
    '550e8400-e29b-41d4-a716-446655440001',
    'Squad Goals',
    'Celebrating friendship and good times',
    ARRAY['friends', 'memories', 'fun', 'moodboard'],
    'https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=800',
    '{
      "pages": [
        {
          "id": "page-friends-1",
          "order": 0,
          "width": 1200,
          "height": 1600,
          "backgroundColor": "#fef3c7",
          "elements": [
            {
              "id": "text-friends-1",
              "type": "text",
              "x": 150,
              "y": 100,
              "width": 400,
              "height": 69,
              "rotation": 0,
              "zIndex": 1,
              "opacity": 1,
              "locked": false,
              "properties": {
                "content": "Best Friends Forever",
                "fontFamily": "Arial",
                "fontSize": 46,
                "fontWeight": "bold",
                "color": "#92400e",
                "align": "left",
                "lineHeight": 1.2
              }
            },
            {
              "id": "img-friends-1",
              "type": "image",
              "x": 100,
              "y": 250,
              "width": 350,
              "height": 400,
              "rotation": -5,
              "zIndex": 2,
              "opacity": 1,
              "locked": false,
              "animation": {
                "type": "bounce",
                "duration": 1,
                "delay": 0,
                "easing": "ease-out",
                "trigger": "load"
              },
              "properties": {
                "assetId": "asset-friends-1",
                "url": "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=800",
                "filters": {
                  "brightness": 0,
                  "contrast": 0,
                  "saturation": 0,
                  "blur": 0,
                  "preset": "none"
                }
              }
            }
          ]
        }
      ],
      "version": 1
    }'::jsonb,
    '{"version": 1, "lastEditedPage": 0, "totalAssets": 3, "totalSize": 6144000, "viewCount": 0}'::jsonb
  )
ON CONFLICT (id) DO NOTHING;

-- Sample Project 8: Minimalist Aesthetic
INSERT INTO projects (id, user_id, title, description, tags, cover_image_url, project_data, metadata) VALUES
  (
    '660e8400-e29b-41d4-a716-446655440018',
    '550e8400-e29b-41d4-a716-446655440001',
    'Minimalist Aesthetic',
    'Clean, simple, beautiful',
    ARRAY['art', 'minimalist', 'design', 'aesthetic'],
    'https://images.unsplash.com/photo-1513364776144-60967b0f800f?w=800',
    '{
      "pages": [
        {
          "id": "page-minimal-1",
          "order": 0,
          "width": 1200,
          "height": 1600,
          "backgroundColor": "#ffffff",
          "elements": [
            {
              "id": "text-minimal-1",
              "type": "text",
              "x": 200,
              "y": 200,
              "width": 400,
              "height": 72,
              "rotation": 0,
              "zIndex": 1,
              "opacity": 1,
              "locked": false,
              "properties": {
                "content": "Less is More",
                "fontFamily": "Arial",
                "fontSize": 48,
                "fontWeight": "bold",
                "color": "#000000",
                "align": "left",
                "lineHeight": 1.2
              }
            },
            {
              "id": "img-minimal-1",
              "type": "image",
              "x": 300,
              "y": 350,
              "width": 600,
              "height": 800,
              "rotation": 0,
              "zIndex": 2,
              "opacity": 1,
              "locked": false,
              "animation": {
                "type": "fade",
                "duration": 1.5,
                "delay": 0,
                "easing": "ease-in-out",
                "trigger": "load"
              },
              "properties": {
                "assetId": "asset-minimal-1",
                "url": "https://images.unsplash.com/photo-1513364776144-60967b0f800f?w=800",
                "filters": {
                  "brightness": 0,
                  "contrast": 0,
                  "saturation": 0,
                  "blur": 0,
                  "preset": "none"
                }
              }
            }
          ]
        }
      ],
      "version": 1
    }'::jsonb,
    '{"version": 1, "lastEditedPage": 0, "totalAssets": 1, "totalSize": 2048000, "viewCount": 0}'::jsonb
  )
ON CONFLICT (id) DO NOTHING;

-- Display summary
DO $$
BEGIN
  RAISE NOTICE '✅ Sample projects inserted successfully!';
  RAISE NOTICE 'Total sample projects: 8';
  RAISE NOTICE '  - Travel: 2 projects';
  RAISE NOTICE '  - Friends: 2 projects';
  RAISE NOTICE '  - Art: 2 projects';
  RAISE NOTICE '  - Nature: 1 project';
  RAISE NOTICE '  - Food: 1 project';
END $$;
