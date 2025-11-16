/**
 * Test Setup and Global Configuration
 */

import { expect } from '@playwright/test';

// Extend expect with custom matchers if needed
export function setupTests() {
  // Set default timeout
  expect.setTimeout(30000);
  
  // Add custom test utilities
  console.log('Test environment initialized');
}

// Environment variables for tests
export const TEST_CONFIG = {
  baseURL: process.env.BASE_URL || 'http://localhost:5173',
  apiURL: process.env.API_URL || 'http://localhost:3000',
  testEmail: process.env.TEST_EMAIL || 'test@example.com',
  testPassword: process.env.TEST_PASSWORD || 'password123',
};
