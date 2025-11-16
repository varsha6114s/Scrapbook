import { test, expect } from '@playwright/test';

/**
 * Performance Testing
 * Tests canvas performance, file uploads, and Time to Interactive
 */

test.describe('Performance Tests', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/login');
    await page.fill('input[name="email"]', process.env.TEST_EMAIL || 'test@example.com');
    await page.fill('input[name="password"]', process.env.TEST_PASSWORD || 'password123');
    await page.click('button[type="submit"]');
  });

  test('should measure Time to Interactive', async ({ page }) => {
    const startTime = Date.now();
    
    // Navigate to archive
    await page.goto('/archive');
    
    // Wait for page to be interactive
    await page.waitForLoadState('networkidle');
    await expect(page.locator('button:has-text("New Project")')).toBeVisible();
    
    const tti = Date.now() - startTime;
    
    console.log(`Time to Interactive: ${tti}ms`);
    
    // Should be interactive within reasonable time
    expect(tti).toBeLessThan(5000);
  });

  test('should handle canvas with 50+ elements', async ({ page }) => {
    // Create new project
    await page.goto('/archive');
    await page.click('text=New Project');
    await page.fill('input[placeholder*="title"]', 'Performance Test');
    await page.click('button:has-text("Create")');
    await expect(page.locator('canvas')).toBeVisible();
    
    const startTime = Date.now();
    
    // Add 50 text elements
    for (let i = 0; i < 50; i++) {
      await page.click('button[aria-label="Add Text"]');
      await page.locator('canvas').click({ 
        position: { 
          x: 100 + (i % 10) * 60, 
          y: 100 + Math.floor(i / 10) * 60 
        } 
      });
      
      // Don't wait between additions to stress test
      if (i % 10 === 0) {
        await page.waitForTimeout(100);
      }
    }
    
    const addTime = Date.now() - startTime;
    console.log(`Time to add 50 elements: ${addTime}ms`);
    
    // Measure render performance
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
    
    console.log(`Canvas FPS with 50 elements: ${fps}`);
    
    // Should maintain at least 30fps
    expect(fps).toBeGreaterThanOrEqual(30);
    
    // Test drag performance
    const dragStart = Date.now();
    await page.locator('canvas').click({ position: { x: 150, y: 150 } });
    await page.mouse.down();
    await page.mouse.move(300, 300, { steps: 10 });
    await page.mouse.up();
    const dragTime = Date.now() - dragStart;
    
    console.log(`Drag operation time: ${dragTime}ms`);
    expect(dragTime).toBeLessThan(1000);
  });

  test('should handle large file upload', async ({ page }) => {
    await page.goto('/archive');
    await page.click('text=New Project');
    await page.fill('input[placeholder*="title"]', 'Upload Test');
    await page.click('button:has-text("Create")');
    await expect(page.locator('canvas')).toBeVisible();
    
    // Create a large file (10MB)
    const largeFileBuffer = Buffer.alloc(10 * 1024 * 1024, 'a');
    
    const startTime = Date.now();
    
    // Upload file
    const fileInput = page.locator('input[type="file"]').first();
    await fileInput.setInputFiles({
      name: 'large-image.png',
      mimeType: 'image/png',
      buffer: largeFileBuffer
    });
    
    // Wait for upload progress
    await expect(page.locator('text=/Uploading|Upload/')).toBeVisible({ timeout: 2000 });
    
    // Wait for upload to complete
    await expect(page.locator('text=Upload complete')).toBeVisible({ timeout: 60000 });
    
    const uploadTime = Date.now() - startTime;
    console.log(`Large file upload time: ${uploadTime}ms`);
    
    // Should complete within reasonable time
    expect(uploadTime).toBeLessThan(60000);
  });

  test('should handle multiple concurrent uploads', async ({ page }) => {
    await page.goto('/archive');
    await page.click('text=New Project');
    await page.fill('input[placeholder*="title"]', 'Multi Upload Test');
    await page.click('button:has-text("Create")');
    await expect(page.locator('canvas')).toBeVisible();
    
    // Create 5 files
    const files = Array.from({ length: 5 }, (_, i) => ({
      name: `image-${i}.png`,
      mimeType: 'image/png',
      buffer: Buffer.alloc(1024 * 1024, 'a') // 1MB each
    }));
    
    const startTime = Date.now();
    
    // Upload all files at once
    const fileInput = page.locator('input[type="file"]').first();
    await fileInput.setInputFiles(files);
    
    // Wait for all uploads to complete
    await expect(page.locator('text=All uploads complete')).toBeVisible({ timeout: 60000 });
    
    const totalTime = Date.now() - startTime;
    console.log(`Multiple file upload time: ${totalTime}ms`);
    
    expect(totalTime).toBeLessThan(60000);
  });

  test('should measure export generation performance', async ({ page }) => {
    // Use existing project
    await page.goto('/archive');
    
    // Open first project
    await page.locator('.project-card').first().click();
    await expect(page.locator('canvas')).toBeVisible();
    
    // Test PNG export
    const pngStart = Date.now();
    await page.click('button:has-text("Export")');
    await page.click('text=PNG');
    
    const downloadPromise = page.waitForEvent('download');
    await page.click('button:has-text("Download")');
    await downloadPromise;
    
    const pngTime = Date.now() - pngStart;
    console.log(`PNG export time: ${pngTime}ms`);
    
    // Should complete quickly
    expect(pngTime).toBeLessThan(5000);
    
    // Close export modal
    await page.click('button[aria-label="Close"]');
    
    // Test PDF export
    const pdfStart = Date.now();
    await page.click('button:has-text("Export")');
    await page.click('text=PDF');
    
    const pdfDownloadPromise = page.waitForEvent('download');
    await page.click('button:has-text("Download")');
    await pdfDownloadPromise;
    
    const pdfTime = Date.now() - pdfStart;
    console.log(`PDF export time: ${pdfTime}ms`);
    
    // Should complete within 60 seconds per requirements
    expect(pdfTime).toBeLessThan(60000);
  });

  test('should measure autosave performance', async ({ page }) => {
    await page.goto('/archive');
    await page.click('text=New Project');
    await page.fill('input[placeholder*="title"]', 'Autosave Perf Test');
    await page.click('button:has-text("Create")');
    await expect(page.locator('canvas')).toBeVisible();
    
    const measurements: number[] = [];
    
    // Make 10 changes and measure autosave time
    for (let i = 0; i < 10; i++) {
      const startTime = Date.now();
      
      await page.click('button[aria-label="Add Text"]');
      await page.locator('canvas').click({ position: { x: 100 + i * 20, y: 100 } });
      
      // Wait for autosave
      await expect(page.locator('text=Saved locally')).toBeVisible({ timeout: 5000 });
      
      const saveTime = Date.now() - startTime;
      measurements.push(saveTime);
      
      await page.waitForTimeout(3500); // Wait for debounce
    }
    
    const avgSaveTime = measurements.reduce((a, b) => a + b, 0) / measurements.length;
    console.log(`Average autosave time: ${avgSaveTime}ms`);
    console.log(`Min: ${Math.min(...measurements)}ms, Max: ${Math.max(...measurements)}ms`);
    
    // Should save within reasonable time
    expect(avgSaveTime).toBeLessThan(5000);
  });

  test('should measure page navigation performance', async ({ page }) => {
    await page.goto('/archive');
    
    // Create project with multiple pages
    await page.click('text=New Project');
    await page.fill('input[placeholder*="title"]', 'Nav Perf Test');
    await page.click('button:has-text("Create")');
    await expect(page.locator('canvas')).toBeVisible();
    
    // Add 5 pages
    for (let i = 0; i < 5; i++) {
      await page.click('button:has-text("Add Page")');
      await page.waitForTimeout(500);
    }
    
    // Measure page flip animation time
    const measurements: number[] = [];
    
    for (let i = 0; i < 5; i++) {
      const startTime = Date.now();
      
      await page.click('button[aria-label="Next Page"]');
      await page.waitForTimeout(500); // Wait for animation
      
      const flipTime = Date.now() - startTime;
      measurements.push(flipTime);
    }
    
    const avgFlipTime = measurements.reduce((a, b) => a + b, 0) / measurements.length;
    console.log(`Average page flip time: ${avgFlipTime}ms`);
    
    // Should be smooth and quick
    expect(avgFlipTime).toBeLessThan(1000);
  });

  test('should measure memory usage', async ({ page }) => {
    await page.goto('/archive');
    await page.click('text=New Project');
    await page.fill('input[placeholder*="title"]', 'Memory Test');
    await page.click('button:has-text("Create")');
    await expect(page.locator('canvas')).toBeVisible();
    
    // Get initial memory
    const initialMemory = await page.evaluate(() => {
      if ('memory' in performance) {
        return (performance as any).memory.usedJSHeapSize;
      }
      return 0;
    });
    
    // Add many elements
    for (let i = 0; i < 100; i++) {
      await page.click('button[aria-label="Add Text"]');
      await page.locator('canvas').click({ 
        position: { 
          x: 100 + (i % 10) * 60, 
          y: 100 + Math.floor(i / 10) * 60 
        } 
      });
      
      if (i % 20 === 0) {
        await page.waitForTimeout(100);
      }
    }
    
    // Get final memory
    const finalMemory = await page.evaluate(() => {
      if ('memory' in performance) {
        return (performance as any).memory.usedJSHeapSize;
      }
      return 0;
    });
    
    if (initialMemory > 0 && finalMemory > 0) {
      const memoryIncrease = (finalMemory - initialMemory) / 1024 / 1024;
      console.log(`Memory increase: ${memoryIncrease.toFixed(2)}MB`);
      
      // Should not leak excessive memory
      expect(memoryIncrease).toBeLessThan(100);
    }
  });
});
