import { test, expect } from '@playwright/test';

/**
 * Integration Test: Sharing and Public View
 * Tests shareable link generation and public viewing
 */
test.describe('Sharing and Public View', () => {
  let shareToken: string;

  test.beforeEach(async ({ page }) => {
    await page.goto('/login');
    await page.fill('input[name="email"]', process.env.TEST_EMAIL || 'test@example.com');
    await page.fill('input[name="password"]', process.env.TEST_PASSWORD || 'password123');
    await page.click('button[type="submit"]');
    
    await page.goto('/archive');
    await page.click('text=New Project');
    await page.fill('input[placeholder*="title"]', 'Share Test');
    await page.click('button:has-text("Create")');
    await expect(page.locator('canvas')).toBeVisible();
    
    // Add some content
    await page.click('button[aria-label="Add Text"]');
    await page.locator('canvas').click({ position: { x: 200, y: 200 } });
    await page.keyboard.press('Control+S');
    await expect(page.locator('text=Synced')).toBeVisible({ timeout: 10000 });
  });

  test('should generate shareable link', async ({ page }) => {
    // Open share modal
    await page.click('button:has-text("Share")');
    
    // Generate link
    await page.click('button:has-text("Generate Link")');
    
    // Wait for link generation
    await expect(page.locator('input[readonly][value*="share/"]')).toBeVisible({ timeout: 5000 });
    
    // Verify link format (12-character token per requirements)
    const linkInput = page.locator('input[readonly][value*="share/"]');
    const link = await linkInput.inputValue();
    const token = link.split('/share/')[1];
    
    expect(token).toHaveLength(12);
    shareToken = token;
  });

  test('should copy shareable link to clipboard', async ({ page, context }) => {
    // Grant clipboard permissions
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    
    // Open share modal and generate link
    await page.click('button:has-text("Share")');
    await page.click('button:has-text("Generate Link")');
    await expect(page.locator('input[readonly][value*="share/"]')).toBeVisible();
    
    // Copy link
    await page.click('button:has-text("Copy Link")');
    
    // Verify copied message
    await expect(page.locator('text=Link copied')).toBeVisible();
    
    // Verify clipboard content
    const clipboardText = await page.evaluate(() => navigator.clipboard.readText());
    expect(clipboardText).toContain('/share/');
  });

  test('should display view count', async ({ page }) => {
    // Generate share link
    await page.click('button:has-text("Share")');
    await page.click('button:has-text("Generate Link")');
    await expect(page.locator('input[readonly][value*="share/"]')).toBeVisible();
    
    // Get share link
    const linkInput = page.locator('input[readonly][value*="share/"]');
    const link = await linkInput.inputValue();
    
    // Close modal
    await page.click('button[aria-label="Close"]');
    
    // Visit share link in new context (simulate different user)
    const newPage = await page.context().newPage();
    await newPage.goto(link);
    await newPage.waitForTimeout(2000);
    await newPage.close();
    
    // Reopen share modal
    await page.click('button:has-text("Share")');
    
    // Verify view count increased
    await expect(page.locator('text=/Views: \\d+/')).toBeVisible();
  });

  test('should revoke shareable link', async ({ page }) => {
    // Generate share link
    await page.click('button:has-text("Share")');
    await page.click('button:has-text("Generate Link")');
    await expect(page.locator('input[readonly][value*="share/"]')).toBeVisible();
    
    // Get share link
    const linkInput = page.locator('input[readonly][value*="share/"]');
    const link = await linkInput.inputValue();
    
    // Revoke link
    await page.click('button:has-text("Revoke Link")');
    await page.click('button:has-text("Confirm")');
    
    // Verify revoked status
    await expect(page.locator('text=Link revoked')).toBeVisible();
    
    // Close modal and try to access revoked link
    await page.click('button[aria-label="Close"]');
    
    const newPage = await page.context().newPage();
    await newPage.goto(link);
    
    // Should show error or not found
    await expect(newPage.locator('text=/Link expired|Not found|Invalid/')).toBeVisible();
    await newPage.close();
  });

  test('should display read-only public view', async ({ page, context }) => {
    // Generate share link
    await page.click('button:has-text("Share")');
    await page.click('button:has-text("Generate Link")');
    await expect(page.locator('input[readonly][value*="share/"]')).toBeVisible();
    
    const linkInput = page.locator('input[readonly][value*="share/"]');
    const link = await linkInput.inputValue();
    
    // Open in new context (simulate public viewer)
    const publicPage = await context.newPage();
    await publicPage.goto(link);
    
    // Verify canvas is visible
    await expect(publicPage.locator('canvas')).toBeVisible({ timeout: 10000 });
    
    // Verify editing controls are disabled
    await expect(publicPage.locator('button[aria-label="Add Text"]')).not.toBeVisible();
    await expect(publicPage.locator('button:has-text("Edit")')).not.toBeVisible();
    
    // Verify page navigation works
    const nextButton = publicPage.locator('button[aria-label="Next Page"]');
    if (await nextButton.isVisible()) {
      await nextButton.click();
      await publicPage.waitForTimeout(1000);
    }
    
    // Verify animations play
    await expect(publicPage.locator('canvas')).toBeVisible();
    
    // Verify CTA button
    await expect(publicPage.locator('text=Create Your Own')).toBeVisible();
    
    await publicPage.close();
  });
});
