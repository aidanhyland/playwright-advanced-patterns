import { test, expect } from '@playwright/test';

const FRUITS_API = '*/**/api/v1/fruits';

test.describe('Network mocking', () => {
  test('renders data from a fully mocked API response', async ({ page }) => {
    await page.route(FRUITS_API, (route) =>
      route.fulfill({ json: [{ name: 'Dragonfruit', id: 1 }, { name: 'Lychee', id: 2 }] }),
    );
    await page.goto('/api-mocking/');
    await expect(page.getByText('Dragonfruit')).toBeVisible();
    await expect(page.getByText('Lychee')).toBeVisible();
    await expect(page.getByText('Strawberry')).toBeHidden();
  });

  test('patches a real API response', async ({ page }) => {
    await page.route(FRUITS_API, async (route) => {
      const response = await route.fetch();
      const json = await response.json();
      json.push({ name: 'Injected by test', id: 999 });
      await route.fulfill({ response, json });
    });
    await page.goto('/api-mocking/');
    await expect(page.getByText('Injected by test')).toBeVisible();
    await expect(page.getByText('Strawberry')).toBeVisible();
  });

  test('handles an empty list', async ({ page }) => {
    await page.route(FRUITS_API, (route) => route.fulfill({ json: [] }));
    await page.goto('/api-mocking/');
    await expect(page.getByRole('listitem')).toHaveCount(0);
  });

  test('survives a server error without crashing', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.route(FRUITS_API, (route) => route.fulfill({ status: 500, body: 'Internal Server Error' }));
    await page.goto('/api-mocking/');
    await expect(page.getByRole('listitem')).toHaveCount(0);
    test.info().annotations.push({ type: 'page-errors', description: errors.join(' | ') || 'none' });
  });

  test('asserts the outgoing request', async ({ page }) => {
    const request = page.waitForRequest(FRUITS_API);
    await page.goto('/api-mocking/');
    const req = await request;
    expect(req.method()).toBe('GET');
    expect((await req.response())?.status()).toBe(200);
  });

  test('blocks non-essential resources for faster, isolated runs', async ({ page }) => {
    const blocked: string[] = [];
    await page.route('**/*', (route) => {
      if (['stylesheet', 'image', 'font', 'media'].includes(route.request().resourceType())) {
        blocked.push(route.request().url());
        return route.abort();
      }
      return route.continue();
    });
    await page.goto('/api-mocking/');
    await expect(page.getByText('Strawberry')).toBeVisible();
    expect(blocked.length).toBeGreaterThan(0);
  });
});
