import { test, expect } from '@playwright/test';

/**
 * Integration Test: Autosave and Cloud Sync
 * Verifies autosave and cloud sync work together
 */
test.describe('Autosave and Cloud Sync', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/login');
    await page.fill('input[name="email"]', process.env.TEST_EMAIL || 'test@example.com');
    await page.fill('input[name="password"]', process.env.TEST_PASSWORD || 'password123');
    await page.click('button[type="submit"]');
    
    await page.goto('/archive');
    await page.click('text=New Project');
    await page.fill('input[placeholder*="title"]', 'Autosave Test');
    await page.click('button:has-text("Create")');
    await expect(page.locator('canvas')).toBeVisible();
  });

  test('should autosave to IndexedDB', async ({ page }) => {
    // Make a change
    await page.click('button[aria-label="Add Text"]');
    await page.locator('canvas').click({ position: { x: 100, y: 100 } });
    
    // Wait for autosave (3 seconds debounce per requirements)
    await expect(page.locator('text=Saving...')).toBeVisible({ timeout: 1000 });
    await expect(page.locator('text=Saved locally')).toBeVisible({ timeout: 5000 });
    
    // Verify IndexedDB has the data
    const hasData = await page.evaluate(async () => {
      const db = await window.indexedDB.open('scrapbook-builder', 1);
      return new Promise((resolve) => {
        db.onsuccess = () => {
          const transaction = db.result.transaction(['projects'], 'readonly');
          const store = transaction.objectStore('projects');
          const request = store.getAll();
          request.onsuccess = () => resolve(request.result.length > 0);
        };
      });
    });
    
    expect(hasData).toBe(true);
  });

  test('should sync to cloud after local save', async ({ page }) => {
    // Make a change
    await page.click('button[aria-label="Add Text"]');
    await page.locator('canvas').click({ position: { x: 150, y: 150 } });
    
    // Wait for autosave
    await expect(page.locator('text=Saved locally')).toBeVisible({ timeout: 5000 });
    
    // Wait for cloud sync (within 30 seconds per requirements)
    await expect(page.locator('text=Syncing...')).toBeVisible({ timeout: 5000 });
    await expect(page.locator('text=Synced')).toBeVisible({ timeout: 35000 });
    
    // Verify sync timestamp is displayed
    const syncStatus = await page.locator('[data-testid="sync-status"]').textContent();
    expect(syncStatus).toContain('Synced');
  });

  test('should recover from sync failure with retry', async ({ page }) => {
    // Simulate network failure
    await page.route('**/api/projects/*', route => route.abort());
    
    // Make a change
    await page.click('button[aria-label="Add Text"]');
    await page.locator('canvas').click({ position: { x: 200, y: 200 } });
    
    // Wait for autosave
    await expect(page.locator('text=Saved locally')).toBeVisible({ timeout: 5000 });
    
    // Should show sync pending
    await expect(page.locator('text=Sync pending')).toBeVisible({ timeout: 10000 });
    
    // Restore network
    await page.unroute('**/api/projects/*');
    
    // Should retry and succeed (exponential backoff with 5 attempts per requirements)
    await expect(page.locator('text=Synced')).toBeVisible({ timeout: 60000 });
  });

  test('should maintain 10 autosave versions', async ({ page }) => {
    // Make 12 changes to exceed the 10 version limit
    for (let i = 0; i < 12; i++) {
      await page.click('button[aria-label="Add Text"]');
      await page.locator('canvas').click({ position: { x: 100 + i * 10, y: 100 } });
      await page.waitForTimeout(3500); // Wait for autosave debounce
    }
    
    // Check IndexedDB has only 10 versions
    const versionCount = await page.evaluate(async () => {
      const db = await window.indexedDB.open('scrapbook-builder', 1);
      return new Promise((resolve) => {
        db.onsuccess = () => {
          const transaction = db.result.transaction(['autosaves'], 'readonly');
          const store = transaction.objectStore('autosaves');
          const request = store.getAll();
          request.onsuccess = () => {
            const autosaves = request.result[0];
            resolve(autosaves?.versions?.length || 0);
          };
        };
      });
    });
    
    expect(versionCount).toBeLessThanOrEqual(10);
  });
});
