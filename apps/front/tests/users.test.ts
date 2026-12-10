import { test, expect } from '@playwright/test';

test('users page loads', async ({ page }) => {
  // Go to the users page
  await page.goto('http://localhost:5173/users');
  
  // Wait for the page to load
  await expect(page).toHaveTitle(/SERVITEC/);
  
  // Check for any console errors
  const consoleErrors: string[] = [];
  page.on('console', (msg) => {
    if (msg.type() === 'error') {
      consoleErrors.push(msg.text());
    }
  });
  
  // Wait a bit for data to load
  await page.waitForTimeout(2000);
  
  // Check for console errors
  if (consoleErrors.length > 0) {
    console.log('Console errors:', consoleErrors);
  }
  
  // Take a screenshot
  await page.screenshot({ path: 'users-page.png', fullPage: true });
  
  // Check the page content type
  const tag = await page.locator('body > *').first().evaluate(el => el.tagName);
  console.log('First element tag:', tag);
});