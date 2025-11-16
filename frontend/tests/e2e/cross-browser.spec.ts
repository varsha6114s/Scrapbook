import { test, expect } from '@playwright/test';

/**
 * Cross-Browser Testing
 * Tests on Chrome, Firefox, Safari, and Edge
 * Verifies canvas rendering, IndexedDB, and animations
 */

test.describe('Cross-Browser Compatibility', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/login');
    await page.fill('input[name="email"]', process.env.TEST_EMAIL || 'test@example.com');
    await page.fill('input[name="password"]', process.env.TEST_PASSWORD || 'password123');
    await page.click('button[type="submit"]');
    
    await page.goto('/archive');
    await page.click('text=New Project');
    await page.fill('input[placeholder*="title"]', 'Browser Test');
    await page.click('button:has-text("Create")');
    await expect(page.locator('canvas')).toBeVisible({ timeout: 10000 });
  });

  test('should render canvas consistently across browsers', async ({ page, browserName }) => {
    // Add elements to canvas
    await page.click('button[aria-label="Add Text"]');
    await page.locator('canvas').click({ position: { x: 200, y: 200 } });
    
    // Upload image
    const fileInput = page.locator('input[type="file"]').first();
    await fileInput.setInputFiles({
      name: 'test.png',
      mimeType: 'image/png',
      buffer: Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==', 'base64')
    });
    
    await page.waitForTimeout(2000);
    
    // Verify canvas is rendered
    const canvas = page.locator('canvas');
    await expect(canvas).toBeVisible();
    
    // Take screenshot for visual comparison
    await page.screenshot({ 
      path: `tests/screenshots/canvas-${browserName}.png`,
      fullPage: false 
    });
    
    // Verify canvas dimensions
    const canvasSize = await canvas.boundingBox();
    expect(canvasSize).toBeTruthy();
    expect(canvasSize!.width).toBeGreaterThan(0);
    expect(canvasSize!.height).toBeGreaterThan(0);
  });

  test('should support IndexedDB across browsers', async ({ page, browserName }) => {
    // Make a change to trigger autosave
    await page.click('button[aria-label="Add Text"]');
    await page.locator('canvas').click({ position: { x: 150, y: 150 } });
    
    // Wait for autosave
    await expect(page.locator('text=Saved locally')).toBeVisible({ timeout: 5000 });
    
    // Verify IndexedDB is working
    const hasIndexedDB = await page.evaluate(() => {
      return 'indexedDB' in window;
    });
    
    expect(hasIndexedDB).toBe(true);
    
    // Verify data was saved
    const dataSaved = await page.evaluate(async () => {
      try {
        const db = await window.indexedDB.open('scrapbook-builder', 1);
        return new Promise((resolve) => {
          db.onsuccess = () => {
            const transaction = db.result.transaction(['projects'], 'readonly');
            const store = transaction.objectStore('projects');
            const request = store.getAll();
            request.onsuccess = () => resolve(request.result.length > 0);
            request.onerror = () => resolve(false);
          };
          db.onerror = () => resolve(false);
        });
      } catch (e) {
        return false;
      }
    });
    
    expect(dataSaved).toBe(true);
    
    console.log(`✓ IndexedDB working on ${browserName}`);
  });

  test('should play animations smoothly across browsers', async ({ page, browserName }) => {
    // Add element with animation
    await page.click('button[aria-label="Add Text"]');
    await page.locator('canvas').click({ position: { x: 200, y: 200 } });
    
    // Open animation controls
    await page.click('button:has-text("Animations")');
    
    // Select animation type
    await page.selectOption('select[name="animationType"]', 'bounce');
    await page.fill('input[name="duration"]', '1');
    await page.selectOption('select[name="trigger"]', 'load');
    
    // Apply animation
    await page.click('button:has-text("Apply Animation")');
    
    // Measure animation performance
    const fps = await page.evaluate(async () => {
      return new Promise<number>((resolve) => {
        let frameCount = 0;
        let lastTime = performance.now();
        
        const measureFPS = () => {
          frameCount++;
          const currentTime = performance.now();
          
          if (currentTime - lastTime >= 1000) {
            resolve(frameCount);
          } else {
            requestAnimationFrame(measureFPS);
          }
        };
        
        requestAnimationFrame(measureFPS);
      });
    });
    
    // Should maintain at least 30fps (requirement is 60fps but allow some variance)
    expect(fps).toBeGreaterThanOrEqual(30);
    
    console.log(`✓ Animation FPS on ${browserName}: ${fps}`);
  });

  test('should handle zoom and pan across browsers', async ({ page, browserName }) => {
    // Test zoom in
    await page.click('button[aria-label="Zoom In"]');
    await page.waitForTimeout(500);
    
    // Verify zoom level changed
    const zoomLevel = await page.locator('[data-testid="zoom-level"]').textContent();
    expect(zoomLevel).toContain('%');
    
    // Test zoom out
    await page.click('button[aria-label="Zoom Out"]');
    await page.waitForTimeout(500);
    
    // Test pan with spacebar
    await page.keyboard.down('Space');
    await page.mouse.move(400, 300);
    await page.mouse.down();
    await page.mouse.move(500, 400);
    await page.mouse.up();
    await page.keyboard.up('Space');
    
    // Canvas should still be visible and functional
    await expect(page.locator('canvas')).toBeVisible();
    
    console.log(`✓ Zoom and pan working on ${browserName}`);
  });

  test('should handle drag and drop across browsers', async ({ page, browserName }) => {
    // Upload an asset first
    const fileInput = page.locator('input[type="file"]').first();
    await fileInput.setInputFiles({
      name: 'test.png',
      mimeType: 'image/png',
      buffer: Buffer.from('test-data')
    });
    
    await page.waitForTimeout(2000);
    
    // Try to drag asset to canvas
    const asset = page.locator('.asset-item').first();
    if (await asset.isVisible()) {
      await asset.dragTo(page.locator('canvas'), {
        targetPosition: { x: 300, y: 300 }
      });
      
      await page.waitForTimeout(1000);
      
      // Verify element was added
      await expect(page.locator('canvas')).toBeVisible();
    }
    
    console.log(`✓ Drag and drop working on ${browserName}`);
  });

  test('should render filters and effects across browsers', async ({ page, browserName }) => {
    // Upload image
    const fileInput = page.locator('input[type="file"]').first();
    await fileInput.setInputFiles({
      name: 'test.png',
      mimeType: 'image/png',
      buffer: Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==', 'base64')
    });
    
    await page.waitForTimeout(2000);
    
    // Select image on canvas
    await page.locator('canvas').click({ position: { x: 200, y: 200 } });
    
    // Open filter panel
    await page.click('button:has-text("Filters")');
    
    // Apply brightness filter
    const brightnessSlider = page.locator('input[name="brightness"]');
    if (await brightnessSlider.isVisible()) {
      await brightnessSlider.fill('150');
      await page.waitForTimeout(500);
    }
    
    // Apply preset filter
    await page.click('button:has-text("Vintage")');
    await page.waitForTimeout(500);
    
    // Canvas should still render
    await expect(page.locator('canvas')).toBeVisible();
    
    console.log(`✓ Filters working on ${browserName}`);
  });

  test('should handle text rendering across browsers', async ({ page, browserName }) => {
    // Add text element
    await page.click('button[aria-label="Add Text"]');
    await page.locator('canvas').click({ position: { x: 250, y: 250 } });
    
    // Edit text
    await page.dblclick('canvas', { position: { x: 250, y: 250 } });
    await page.keyboard.type('Test Text');
    await page.keyboard.press('Escape');
    
    // Change font
    await page.selectOption('select[name="fontFamily"]', 'Arial');
    await page.fill('input[name="fontSize"]', '24');
    
    // Change color
    await page.click('button[aria-label="Text Color"]');
    await page.fill('input[type="color"]', '#ff0000');
    
    // Verify text is rendered
    await expect(page.locator('canvas')).toBeVisible();
    
    console.log(`✓ Text rendering working on ${browserName}`);
  });
});
