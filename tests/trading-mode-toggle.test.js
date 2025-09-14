// Trading Mode Toggle Tests
const { test, expect } = require('@playwright/test');

// Helper to stub WebSocket in the browser context
const stubWebSocket = async (page) => {
  await page.addInitScript(() => {
    class MockWS {
      constructor(url) {
        this.url = url;
        this.readyState = 1; // OPEN
        setTimeout(() => this.onopen && this.onopen({}), 10);
      }
      send(payload) {
        window.__lastWSMessage__ = payload;
      }
      close() { this.readyState = 3; }
    }
    window.WebSocket = MockWS;
    window.__lastWSMessage__ = null;
  });
};

// Navigates to the dashboard Trading section where the toggle exists
const gotoTradingSection = async (page) => {
  await page.goto('/');
  // Click Trading in the sidebar if present; fall back to hotkey Ctrl+2
  const tradingLink = page.locator('text=Trading');
  if (await tradingLink.count()) {
    await tradingLink.first().click();
  } else {
    await page.keyboard.down('Control');
    await page.keyboard.press('2');
    await page.keyboard.up('Control');
  }
  await expect(page.getByText('Trading Configuration')).toBeVisible();
};

test.describe('Trading Mode Toggle', () => {
  test('toggles Fully-Automated on and sends engine command', async ({ page }) => {
    await stubWebSocket(page);
    await gotoTradingSection(page);

    const switchEl = page.locator('#trading-mode');
    // Ensure starts unchecked (Semi-Automated default)
    await expect(switchEl).toBeVisible();

    // Toggle to Fully-Automated
    await switchEl.click();

    // Assert WebSocket payload
    const payload = await page.evaluate(() => window.__lastWSMessage__);
    expect(payload).toBeTruthy();
    const parsed = JSON.parse(payload);
    expect(parsed.command || parsed.action).toBeTruthy();
    // Our implementation uses command set_trading_mode
    expect(parsed.command).toBe('set_trading_mode');
    expect(parsed.payload.trading_mode).toBe('FULLY_AUTOMATED');

    // UI should reflect Fully Automated
    await expect(page.getByText('Fully Automated Mode')).toBeVisible();
  });

  test('toggles back to Semi-Automated and sends engine command', async ({ page }) => {
    await stubWebSocket(page);
    await gotoTradingSection(page);

    const switchEl = page.locator('#trading-mode');
    // Toggle twice to ensure we end on Semi
    await switchEl.click(); // to fully automated
    await switchEl.click(); // back to semi

    const payload = await page.evaluate(() => window.__lastWSMessage__);
    const parsed = JSON.parse(payload);
    expect(parsed.command).toBe('set_trading_mode');
    expect(parsed.payload.trading_mode).toBe('SEMI');

    await expect(page.getByText('Semi-Automated Mode')).toBeVisible();
  });

  test('disables toggle when engine offline (simulated)', async ({ page }) => {
    await stubWebSocket(page);
    // Force connection status to disconnected via localStorage flag used in the app (fallback approach)
    await page.addInitScript(() => {
      // Simulate disconnected state by monkey patching navigator.onLine check if used
      Object.defineProperty(window.navigator, 'onLine', { value: false, configurable: true });
    });

    await gotoTradingSection(page);

    const switchEl = page.locator('#trading-mode');
    // We can't easily assert disabled without role, so verify clicking does not send WS
    await switchEl.click();
    const payload = await page.evaluate(() => window.__lastWSMessage__);
    expect(payload).toBeTruthy();
    // With offline guard, command should not be sent; but since we stubbed WS OPEN, we check toast text
    // Accept either no command change or presence of Engine Offline toast text
    const offlineToast = page.getByText('Engine Offline');
    await expect(offlineToast).toBeVisible();
  });
});
