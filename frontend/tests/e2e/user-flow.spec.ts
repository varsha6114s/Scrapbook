import { test, expect } from '@playwright/test';

/**
 * Integration Test: Complete User Flow
 * Tests: register → create project → add elements → save → export
 */
test.describe('Complete User Flow', () => {
  const testEmail = `test-${Date.now()}@example.com`;
  const testPassword = 'TestPassword123!';
  const projectTitle = 'My Test Scrapbook';

  test('should complete full user journey', async ({ page }) => {
    // Step 1: Register
    await page.goto('/');
    await page.click('text=Register');
    
    await page.fill('input[name="name"]', 'Test User');
    await page.fill('input[name="email"]', testEmail);
    await page.fill('input[name="password"]', testPassword);
    await page.click('button[type="submit"]');
    
    // Wait for redirect to archive
    await expect(page).toHaveURL(/\/archive/);
    
    // Step 2: Create new project
    await page.click('text=New Project');
    await page.fill('input[placeholder*="title"]', projectTitle);
    await page.click('button:has-text("Create")');
    
    // Wait for canvas editor to load
    await expect(page.locator('canvas')).toBeVisible({ timeout: 10000 });
    
    // Step 3: Add text element
    await page.click('button[aria-label="Add Text"]');
    await page.locator('canvas').click({ position: { x: 200, y: 200 } });
    
    // Verify text element was added
    await expect(page.locator('text=Double click to edit')).toBeVisible();
    
    // Step 4: Upload and add image
    const fileInput = page.locator('input[type="file"]');
    await fileInput.setInputFiles({
      name: 'test-image.png',
      mimeType: 'image/png',
      buffer: Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==', 'base64')
    });
    
    // Wait for upload to complete
    await expect(page.locator('text=Upload complete')).toBeVisible({ timeout: 5000 });
    
    // Step 5: Verify autosave
    await expect(page.locator('text=Saved locally')).toBeVisible({ timeout: 5000 });
    
    // Step 6: Manual save
    await page.keyboard.press('Control+S');
    await expect(page.locator('text=Synced')).toBeVisible({ timeout: 10000 });
    
    // Step 7: Export as PNG
    await page.click('button:has-text("Export")');
    await page.click('text=PNG');
    
    const downloadPromise = page.waitForEvent('download');
    await page.click('button:has-text("Download")');
    const download = await downloadPromise;
    
    expect(download.suggestedFilename()).toContain('.png');
  });
});
