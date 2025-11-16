import { test, expect } from '@playwright/test';

/**
 * Integration Test: AI Features End-to-End
 * Tests AI layout generation, caption writing, and sticker generation
 */
test.describe('AI Features', () => {
  test.beforeEach(async ({ page }) => {
    // Login with test account
    await page.goto('/login');
    await page.fill('input[name="email"]', process.env.TEST_EMAIL || 'test@example.com');
    await page.fill('input[name="password"]', process.env.TEST_PASSWORD || 'password123');
    await page.click('button[type="submit"]');
    
    // Create new project
    await page.goto('/archive');
    await page.click('text=New Project');
    await page.fill('input[placeholder*="title"]', 'AI Test Project');
    await page.click('button:has-text("Create")');
    await expect(page.locator('canvas')).toBeVisible();
  });

  test('should generate AI layout', async ({ page }) => {
    // Open AI panel
    await page.click('button:has-text("AI Tools")');
    await page.click('text=Layout Generator');
    
    // Upload multiple images
    const fileInput = page.locator('input[type="file"][multiple]');
    await fileInput.setInputFiles([
      { name: 'img1.png', mimeType: 'image/png', buffer: Buffer.from('test1') },
      { name: 'img2.png', mimeType: 'image/png', buffer: Buffer.from('test2') },
      { name: 'img3.png', mimeType: 'image/png', buffer: Buffer.from('test3') },
    ]);
    
    // Generate layout
    await page.click('button:has-text("Generate Layout")');
    
    // Wait for generation (max 10 seconds per requirements)
    await expect(page.locator('text=Generating')).toBeVisible();
    await expect(page.locator('.layout-option')).toHaveCount(3, { timeout: 15000 });
    
    // Select first layout
    await page.locator('.layout-option').first().click();
    await page.click('button:has-text("Apply Layout")');
    
    // Verify images were placed on canvas
    await expect(page.locator('canvas')).toBeVisible();
    await expect(page.locator('text=Layout applied')).toBeVisible();
  });

  test('should generate AI captions', async ({ page }) => {
    // Add an image first
    const fileInput = page.locator('input[type="file"]').first();
    await fileInput.setInputFiles({
      name: 'test.png',
      mimeType: 'image/png',
      buffer: Buffer.from('test-image-data')
    });
    
    await page.waitForTimeout(1000);
    
    // Open AI caption writer
    await page.click('button:has-text("AI Tools")');
    await page.click('text=Caption Writer');
    
    // Select tone
    await page.selectOption('select[name="tone"]', 'aesthetic');
    
    // Generate captions
    await page.click('button:has-text("Generate Captions")');
    
    // Wait for generation (max 5 seconds per requirements)
    await expect(page.locator('.caption-option')).toHaveCount(3, { timeout: 10000 });
    
    // Verify caption length (20-200 characters)
    const captions = await page.locator('.caption-option').allTextContents();
    captions.forEach(caption => {
      expect(caption.length).toBeGreaterThanOrEqual(20);
      expect(caption.length).toBeLessThanOrEqual(200);
    });
    
    // Select and apply caption
    await page.locator('.caption-option').first().click();
    await expect(page.locator('text=Caption added')).toBeVisible();
  });

  test('should generate AI stickers', async ({ page }) => {
    // Open AI sticker generator
    await page.click('button:has-text("AI Tools")');
    await page.click('text=Sticker Generator');
    
    // Select theme
    await page.click('button:has-text("Nature")');
    
    // Generate stickers
    await page.click('button:has-text("Generate Stickers")');
    
    // Wait for generation (max 15 seconds per requirements)
    await expect(page.locator('text=Generating')).toBeVisible();
    await expect(page.locator('.sticker-option')).toHaveCount(4, { timeout: 20000 });
    
    // Verify stickers are added to library
    await expect(page.locator('text=Stickers added to library')).toBeVisible();
    
    // Drag sticker to canvas
    const sticker = page.locator('.sticker-option').first();
    await sticker.dragTo(page.locator('canvas'), {
      targetPosition: { x: 300, y: 300 }
    });
    
    await expect(page.locator('text=Sticker placed')).toBeVisible();
  });
});
