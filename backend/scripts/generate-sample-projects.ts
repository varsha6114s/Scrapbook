/**
 * Script to generate comprehensive sample scrapbook projects
 * Run with: npm run generate-samples
 */

import { v4 as uuidv4 } from 'uuid';

// Sample user ID (from seed data)
const DEMO_USER_ID = '550e8400-e29b-41d4-a716-446655440001';

// Unsplash sample images (free to use)
const SAMPLE_IMAGES = {
  travel: [
    'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800',
    'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800',
    'https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?w=800',
    'https://images.unsplash.com/photo-1530789253388-582c481c54b0?w=800',
  ],
  friends: [
    'https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=800',
    'https://images.unsplash.com/photo-1511632765486-a01980e01a18?w=800',
    'https://images.unsplash.com/photo-1543269865-cbf427effbad?w=800',
  ],
  art: [
    'https://images.unsplash.com/photo-1460661419201-fd4cecdf8a8b?w=800',
    'https://images.unsplash.com/photo-1513364776144-60967b0f800f?w=800',
    'https://images.unsplash.com/photo-1547826039-bfc35e0f1ea8?w=800',
  ],
  nature: [
    'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=800',
    'https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=800',
    'https://images.unsplash.com/photo-1426604966848-d7adac402bff?w=800',
  ],
  food: [
    'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=800',
    'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=800',
  ],
};

interface Element {
  id: string;
  type: 'image' | 'text' | 'sticker' | 'drawing';
  x: number;
  y: number;
  width: number;
  height: number;
  rotation: number;
  zIndex: number;
  opacity: number;
  locked: boolean;
  animation?: any;
  properties: any;
}

interface Page {
  id: string;
  order: number;
  width: number;
  height: number;
  backgroundColor: string;
  elements: Element[];
}

interface Project {
  id: string;
  user_id: string;
  title: string;
  description: string;
  tags: string[];
  cover_image_url: string;
  project_data: {
    pages: Page[];
    version: number;
  };
  metadata: {
    version: number;
    lastEditedPage: number;
    totalAssets: number;
    totalSize: number;
    viewCount: number;
  };
}

// Helper to create text element
function createTextElement(
  text: string,
  x: number,
  y: number,
  fontSize: number = 32,
  color: string = '#1f2937',
  fontWeight: string = 'normal'
): Element {
  return {
    id: uuidv4(),
    type: 'text',
    x,
    y,
    width: 400,
    height: fontSize * 1.5,
    rotation: 0,
    zIndex: 1,
    opacity: 1,
    locked: false,
    properties: {
      content: text,
      fontFamily: 'Arial',
      fontSize,
      fontWeight,
      color,
      align: 'left',
      lineHeight: 1.2,
    },
  };
}

// Helper to create image element
function createImageElement(
  url: string,
  x: number,
  y: number,
  width: number,
  height: number,
  rotation: number = 0,
  animation?: any
): Element {
  return {
    id: uuidv4(),
    type: 'image',
    x,
    y,
    width,
    height,
    rotation,
    zIndex: 2,
    opacity: 1,
    locked: false,
    animation,
    properties: {
      assetId: uuidv4(),
      url,
      filters: {
        brightness: 0,
        contrast: 0,
        saturation: 0,
        blur: 0,
        preset: 'none',
      },
    },
  };
}

// Helper to create sticker element
function createStickerElement(
  emoji: string,
  x: number,
  y: number,
  size: number = 80
): Element {
  return {
    id: uuidv4(),
    type: 'sticker',
    x,
    y,
    width: size,
    height: size,
    rotation: Math.random() * 30 - 15,
    zIndex: 10,
    opacity: 1,
    locked: false,
    properties: {
      emoji,
    },
  };
}

// Sample Project 1: Summer Beach Vacation
function createBeachVacationProject(): Project {
  const page1: Page = {
    id: uuidv4(),
    order: 0,
    width: 1200,
    height: 1600,
    backgroundColor: '#e0f2fe',
    elements: [
      createTextElement('Summer Vibes 2024', 100, 80, 48, '#0369a1', 'bold'),
      createTextElement('Beach memories that last forever', 100, 150, 24, '#0c4a6e'),
      createImageElement(SAMPLE_IMAGES.travel[0], 150, 250, 400, 300, -2, {
        type: 'fade',
        duration: 1,
        delay: 0,
        easing: 'ease-in-out',
        trigger: 'load',
      }),
      createImageElement(SAMPLE_IMAGES.travel[1], 600, 280, 450, 350, 3),
      createStickerElement('🌊', 120, 220, 60),
      createStickerElement('☀️', 1050, 250, 70),
      createStickerElement('🏖️', 550, 600, 65),
    ],
  };

  const page2: Page = {
    id: uuidv4(),
    order: 1,
    width: 1200,
    height: 1600,
    backgroundColor: '#fef3c7',
    elements: [
      createTextElement('Golden Hour', 100, 100, 42, '#92400e', 'bold'),
      createImageElement(SAMPLE_IMAGES.travel[2], 200, 200, 800, 600, 0, {
        type: 'glow',
        duration: 2,
        delay: 0.5,
        easing: 'ease-in-out',
        trigger: 'load',
      }),
      createTextElement('Chasing sunsets by the ocean', 150, 850, 28, '#78350f'),
      createStickerElement('🌅', 950, 180, 80),
    ],
  };

  return {
    id: uuidv4(),
    user_id: DEMO_USER_ID,
    title: 'Summer Beach Vacation',
    description: 'Unforgettable memories from our coastal getaway',
    tags: ['travel', 'summer', 'beach', 'vacation'],
    cover_image_url: SAMPLE_IMAGES.travel[0],
    project_data: {
      pages: [page1, page2],
      version: 1,
    },
    metadata: {
      version: 1,
      lastEditedPage: 0,
      totalAssets: 4,
      totalSize: 8192000,
      viewCount: 0,
    },
  };
}

// Sample Project 2: Birthday Celebration
function createBirthdayProject(): Project {
  const page1: Page = {
    id: uuidv4(),
    order: 0,
    width: 1200,
    height: 1600,
    backgroundColor: '#fce7f3',
    elements: [
      createTextElement('Happy Birthday! 🎉', 150, 100, 52, '#be185d', 'bold'),
      createImageElement(SAMPLE_IMAGES.friends[0], 100, 250, 450, 400, -3, {
        type: 'bounce',
        duration: 1.5,
        delay: 0,
        easing: 'ease-out',
        trigger: 'load',
      }),
      createImageElement(SAMPLE_IMAGES.friends[1], 600, 300, 500, 450, 2),
      createStickerElement('🎂', 80, 220, 90),
      createStickerElement('🎈', 1050, 280, 75),
      createStickerElement('🎁', 550, 700, 80),
      createStickerElement('✨', 200, 650, 60),
      createTextElement('Best day ever with amazing friends!', 150, 800, 26, '#9f1239'),
    ],
  };

  return {
    id: uuidv4(),
    user_id: DEMO_USER_ID,
    title: 'Birthday Bash 2024',
    description: 'Celebrating another year with the best people',
    tags: ['friends', 'celebration', 'birthday', 'party'],
    cover_image_url: SAMPLE_IMAGES.friends[0],
    project_data: {
      pages: [page1],
      version: 1,
    },
    metadata: {
      version: 1,
      lastEditedPage: 0,
      totalAssets: 2,
      totalSize: 4096000,
      viewCount: 0,
    },
  };
}

// Sample Project 3: Art Portfolio
function createArtPortfolioProject(): Project {
  const page1: Page = {
    id: uuidv4(),
    order: 0,
    width: 1200,
    height: 1600,
    backgroundColor: '#f5f5f5',
    elements: [
      createTextElement('My Creative Journey', 100, 80, 46, '#1f2937', 'bold'),
      createTextElement('A collection of my favorite works', 100, 150, 22, '#6b7280'),
      createImageElement(SAMPLE_IMAGES.art[0], 150, 250, 400, 500, 0),
      createImageElement(SAMPLE_IMAGES.art[1], 600, 250, 450, 500, 0),
    ],
  };

  const page2: Page = {
    id: uuidv4(),
    order: 1,
    width: 1200,
    height: 1600,
    backgroundColor: '#ffffff',
    elements: [
      createImageElement(SAMPLE_IMAGES.art[2], 200, 150, 800, 600, 0, {
        type: 'slide',
        duration: 1.2,
        delay: 0,
        easing: 'ease-out',
        trigger: 'load',
      }),
      createTextElement('Abstract Expressions', 250, 850, 36, '#374151', 'bold'),
      createTextElement('Exploring color and form', 250, 920, 24, '#9ca3af'),
      createStickerElement('🎨', 150, 800, 70),
    ],
  };

  return {
    id: uuidv4(),
    user_id: DEMO_USER_ID,
    title: 'Art Portfolio 2024',
    description: 'Showcasing my creative works and artistic journey',
    tags: ['art', 'portfolio', 'creative', 'design'],
    cover_image_url: SAMPLE_IMAGES.art[0],
    project_data: {
      pages: [page1, page2],
      version: 1,
    },
    metadata: {
      version: 1,
      lastEditedPage: 0,
      totalAssets: 5,
      totalSize: 10240000,
      viewCount: 0,
    },
  };
}

// Sample Project 4: Nature Photography
function createNatureProject(): Project {
  const page1: Page = {
    id: uuidv4(),
    order: 0,
    width: 1200,
    height: 1600,
    backgroundColor: '#ecfccb',
    elements: [
      createTextElement('Into the Wild', 150, 100, 50, '#365314', 'bold'),
      createImageElement(SAMPLE_IMAGES.nature[0], 100, 250, 1000, 700, 0, {
        type: 'fade',
        duration: 1.5,
        delay: 0,
        easing: 'ease-in',
        trigger: 'load',
      }),
      createTextElement('Finding peace in nature', 150, 1000, 28, '#3f6212'),
      createStickerElement('🌲', 1050, 220, 85),
      createStickerElement('🦋', 80, 950, 70),
    ],
  };

  const page2: Page = {
    id: uuidv4(),
    order: 1,
    width: 1200,
    height: 1600,
    backgroundColor: '#dbeafe',
    elements: [
      createImageElement(SAMPLE_IMAGES.nature[1], 150, 150, 450, 600, -2),
      createImageElement(SAMPLE_IMAGES.nature[2], 650, 200, 450, 550, 3),
      createTextElement('Mountain Majesty', 200, 850, 38, '#1e3a8a', 'bold'),
      createStickerElement('⛰️', 150, 100, 75),
    ],
  };

  return {
    id: uuidv4(),
    user_id: DEMO_USER_ID,
    title: 'Nature Photography Collection',
    description: 'Capturing the beauty of the natural world',
    tags: ['nature', 'photography', 'outdoors', 'landscape'],
    cover_image_url: SAMPLE_IMAGES.nature[0],
    project_data: {
      pages: [page1, page2],
      version: 1,
    },
    metadata: {
      version: 1,
      lastEditedPage: 0,
      totalAssets: 3,
      totalSize: 7168000,
      viewCount: 0,
    },
  };
}

// Sample Project 5: Food Adventures
function createFoodProject(): Project {
  const page1: Page = {
    id: uuidv4(),
    order: 0,
    width: 1200,
    height: 1600,
    backgroundColor: '#fff7ed',
    elements: [
      createTextElement('Foodie Adventures', 150, 100, 48, '#9a3412', 'bold'),
      createTextElement('Delicious moments worth remembering', 150, 170, 24, '#c2410c'),
      createImageElement(SAMPLE_IMAGES.food[0], 200, 280, 800, 600, 0, {
        type: 'sparkle',
        duration: 2,
        delay: 0,
        easing: 'ease-in-out',
        trigger: 'load',
      }),
      createImageElement(SAMPLE_IMAGES.food[1], 150, 950, 400, 500, -3),
      createImageElement(SAMPLE_IMAGES.food[0], 600, 1000, 450, 450, 2),
      createStickerElement('🍕', 120, 250, 80),
      createStickerElement('🍰', 1050, 920, 75),
      createStickerElement('☕', 550, 900, 70),
    ],
  };

  return {
    id: uuidv4(),
    user_id: DEMO_USER_ID,
    title: 'Culinary Journey',
    description: 'A delicious collection of food experiences',
    tags: ['food', 'cooking', 'restaurant', 'moodboard'],
    cover_image_url: SAMPLE_IMAGES.food[0],
    project_data: {
      pages: [page1],
      version: 1,
    },
    metadata: {
      version: 1,
      lastEditedPage: 0,
      totalAssets: 2,
      totalSize: 5120000,
      viewCount: 0,
    },
  };
}

// Sample Project 6: Travel Memories - Multi-page
function createTravelMemoriesProject(): Project {
  const page1: Page = {
    id: uuidv4(),
    order: 0,
    width: 1200,
    height: 1600,
    backgroundColor: '#fef9c3',
    elements: [
      createTextElement('Around the World', 150, 120, 52, '#713f12', 'bold'),
      createImageElement(SAMPLE_IMAGES.travel[0], 150, 250, 900, 650, 0),
      createStickerElement('✈️', 1000, 200, 90),
      createStickerElement('🌍', 100, 200, 85),
    ],
  };

  const page2: Page = {
    id: uuidv4(),
    order: 1,
    width: 1200,
    height: 1600,
    backgroundColor: '#e0e7ff',
    elements: [
      createTextElement('European Adventures', 150, 100, 40, '#3730a3', 'bold'),
      createImageElement(SAMPLE_IMAGES.travel[1], 100, 220, 450, 550, -2),
      createImageElement(SAMPLE_IMAGES.travel[2], 600, 250, 500, 600, 3),
      createTextElement('Exploring historic cities', 200, 900, 26, '#4338ca'),
      createStickerElement('🗼', 80, 180, 70),
    ],
  };

  const page3: Page = {
    id: uuidv4(),
    order: 2,
    width: 1200,
    height: 1600,
    backgroundColor: '#fce7f3',
    elements: [
      createTextElement('Tropical Paradise', 200, 150, 44, '#be185d', 'bold'),
      createImageElement(SAMPLE_IMAGES.travel[3], 150, 280, 900, 700, 0, {
        type: 'glow',
        duration: 2.5,
        delay: 0,
        easing: 'ease-in-out',
        trigger: 'load',
      }),
      createTextElement('Island life at its finest', 200, 1050, 28, '#9f1239'),
      createStickerElement('🌴', 1050, 250, 80),
      createStickerElement('🥥', 100, 1000, 75),
    ],
  };

  return {
    id: uuidv4(),
    user_id: DEMO_USER_ID,
    title: 'World Travel Memories',
    description: 'Adventures from around the globe',
    tags: ['travel', 'adventure', 'wanderlust', 'vacation'],
    cover_image_url: SAMPLE_IMAGES.travel[0],
    project_data: {
      pages: [page1, page2, page3],
      version: 1,
    },
    metadata: {
      version: 1,
      lastEditedPage: 0,
      totalAssets: 6,
      totalSize: 12288000,
      viewCount: 0,
    },
  };
}

// Sample Project 7: Friendship Collage
function createFriendshipProject(): Project {
  const page1: Page = {
    id: uuidv4(),
    order: 0,
    width: 1200,
    height: 1600,
    backgroundColor: '#fef3c7',
    elements: [
      createTextElement('Best Friends Forever', 150, 100, 46, '#92400e', 'bold'),
      createImageElement(SAMPLE_IMAGES.friends[0], 100, 250, 350, 400, -5, {
        type: 'bounce',
        duration: 1,
        delay: 0,
        easing: 'ease-out',
        trigger: 'load',
      }),
      createImageElement(SAMPLE_IMAGES.friends[1], 500, 280, 350, 420, 0),
      createImageElement(SAMPLE_IMAGES.friends[2], 900, 250, 250, 350, 5),
      createTextElement('Making memories together', 150, 750, 30, '#78350f'),
      createStickerElement('💕', 450, 220, 75),
      createStickerElement('🌟', 850, 220, 70),
      createStickerElement('😊', 200, 700, 65),
    ],
  };

  return {
    id: uuidv4(),
    user_id: DEMO_USER_ID,
    title: 'Squad Goals',
    description: 'Celebrating friendship and good times',
    tags: ['friends', 'memories', 'fun', 'moodboard'],
    cover_image_url: SAMPLE_IMAGES.friends[0],
    project_data: {
      pages: [page1],
      version: 1,
    },
    metadata: {
      version: 1,
      lastEditedPage: 0,
      totalAssets: 3,
      totalSize: 6144000,
      viewCount: 0,
    },
  };
}

// Sample Project 8: Minimalist Aesthetic
function createMinimalistProject(): Project {
  const page1: Page = {
    id: uuidv4(),
    order: 0,
    width: 1200,
    height: 1600,
    backgroundColor: '#ffffff',
    elements: [
      createTextElement('Less is More', 200, 200, 48, '#000000', 'bold'),
      createImageElement(SAMPLE_IMAGES.art[1], 300, 350, 600, 800, 0, {
        type: 'fade',
        duration: 1.5,
        delay: 0,
        easing: 'ease-in-out',
        trigger: 'load',
      }),
      createTextElement('Simplicity in design', 350, 1250, 26, '#4b5563'),
    ],
  };

  return {
    id: uuidv4(),
    user_id: DEMO_USER_ID,
    title: 'Minimalist Aesthetic',
    description: 'Clean, simple, beautiful',
    tags: ['art', 'minimalist', 'design', 'aesthetic'],
    cover_image_url: SAMPLE_IMAGES.art[1],
    project_data: {
      pages: [page1],
      version: 1,
    },
    metadata: {
      version: 1,
      lastEditedPage: 0,
      totalAssets: 1,
      totalSize: 2048000,
      viewCount: 0,
    },
  };
}

// Generate all sample projects
export function generateSampleProjects(): Project[] {
  return [
    createBeachVacationProject(),
    createBirthdayProject(),
    createArtPortfolioProject(),
    createNatureProject(),
    createFoodProject(),
    createTravelMemoriesProject(),
    createFriendshipProject(),
    createMinimalistProject(),
  ];
}

// Generate SQL INSERT statements
export function generateSQLInserts(): string {
  const projects = generateSampleProjects();
  let sql = '-- Sample scrapbook projects with rich content\n\n';

  projects.forEach((project) => {
    sql += `INSERT INTO projects (id, user_id, title, description, tags, cover_image_url, project_data, metadata) VALUES\n`;
    sql += `  (\n`;
    sql += `    '${project.id}',\n`;
    sql += `    '${project.user_id}',\n`;
    sql += `    '${project.title}',\n`;
    sql += `    '${project.description}',\n`;
    sql += `    ARRAY[${project.tags.map((t) => `'${t}'`).join(', ')}],\n`;
    sql += `    '${project.cover_image_url}',\n`;
    sql += `    '${JSON.stringify(project.project_data)}'::jsonb,\n`;
    sql += `    '${JSON.stringify(project.metadata)}'::jsonb\n`;
    sql += `  )\n`;
    sql += `ON CONFLICT (id) DO NOTHING;\n\n`;
  });

  return sql;
}

// Main execution
if (require.main === module) {
  console.log('Generating sample projects...\n');
  const projects = generateSampleProjects();
  console.log(`Generated ${projects.length} sample projects:\n`);
  
  projects.forEach((p, i) => {
    console.log(`${i + 1}. ${p.title}`);
    console.log(`   - Tags: ${p.tags.join(', ')}`);
    console.log(`   - Pages: ${p.project_data.pages.length}`);
    console.log(`   - Elements: ${p.project_data.pages.reduce((sum, page) => sum + page.elements.length, 0)}`);
    console.log('');
  });

  console.log('\nSQL INSERT statements:\n');
  console.log(generateSQLInserts());
}
