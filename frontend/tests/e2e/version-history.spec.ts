import { test, expect } from '@playwright/test';

/**
 * Integration Test: Version History
 * Tests version creation and restoration
 */
test.describe('Version History', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/login');
    await page.fill('input[name="email"]', process.env.TEST_EMAIL || 'test@example.com');
    await page.fill('input[name="password"]', process.env.TEST_PASSWORD || 'password123');
    await page.click('button[type="submit"]');
    
    await page.goto('/archive');
    await page.click('text=New Project');
    await page.fill('input[placeholder*="title"]', 'Version Test');
    await page.click('button:has-text("Create")');
    await expect(page.locator('canvas')).toBeVisible();
  });

  test('should create version on manual save', async ({ page }) => {
    // Make initial change
    await page.click('button[aria-label="Add Text"]');
    await page.locator('canvas').click({ position: { x: 100, y: 100 } });
    
    // Manual save (Ctrl+S)
    await page.keyboard.press('Control+S');
    await expect(page.locator('text=Synced')).toBeVisible({ timeout: 10000 });
    
    // Open version history
    await page.click('button:has-text("History")');
    await expect(page.locator('.version-item')).toHaveCount(1, { timeout: 5000 });
    
    // Verify version has timestamp and thumbnail
    const version = page.locator('.version-item').first();
    await expect(version.locator('img')).toBeVisible();
    await expect(version.locator('text=/\\d{1,2}:\\d{2}/')).toBeVisible();
  });

  test('should maintain last 10 versions', async ({ page }) => {
    // Create 12 versions
    for (let i = 0; i < 12; i++) {
      await page.click('button[aria-label="Add Text"]');
      await page.locator('canvas').click({ position: { x: 100 + i * 10, y: 100 } });
      await page.keyboard.press('Control+S');
      await page.waitForTimeout(2000);
    }
    
    // Open version history
    await page.click('button:has-text("History")');
    
    // Should have max 10 versions
    const versionCount = await page.locator('.version-item').count();
    expect(versionCount).toBeLessThanOrEqual(10);
  });

  test('should restore previous version', async ({ page }) => {
    // Create first version
    await page.click('button[aria-label="Add Text"]');
    await page.locator('canvas').click({ position: { x: 100, y: 100 } });
    await page.keyboard.press('Control+S');
    await page.waitForTimeout(2000);
    
    // Create second version with different content
    await page.click('button[aria-label="Add Text"]');
    await page.locator('canvas').click({ position: { x: 300, y: 300 } });
    await page.keyboard.press('Control+S');
    await page.waitForTimeout(2000);
    
    // Open version history
    await page.click('button:has-text("History")');
    await expect(page.locator('.version-item')).toHaveCount(2);
    
    // Restore first version
    await page.locator('.version-item').nth(1).click();
    await page.click('button:has-text("Restore")');
    
    // Confirm restoration
    await page.click('button:has-text("Confirm")');
    
    // Verify restoration message
    await expect(page.locator('text=Version restored')).toBeVisible();
    
    // Verify new version was created from restored state
    await page.click('button:has-text("History")');
    await expect(page.locator('.version-item')).toHaveCount(3);
  });

  test('should display version timeline with previews', async ({ page }) => {
    // Create 3 versions
    for (let i = 0; i < 3; i++) {
      await page.click('button[aria-label="Add Text"]');
      await page.locator('canvas').click({ position: { x: 100 + i * 50, y: 100 } });
      await page.keyboard.press('Control+S');
      await page.waitForTimeout(2000);
    }
    
    // Open version history
    await page.click('button:has-text("History")');
    
    // Verify timeline display
    const versions = page.locator('.version-item');
    await expect(versions).toHaveCount(3);
    
    // Each version should have thumbnail and timestamp
    for (let i = 0; i < 3; i++) {
      const version = versions.nth(i);
      await expect(version.locator('img')).toBeVisible();
      await expect(version.locator('[data-testid="version-timestamp"]')).toBeVisible();
    }
  });
});
