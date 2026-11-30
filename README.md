# Playwright Advanced Patterns — Accessibility, Visual & Network Testing

![Playwright](https://img.shields.io/badge/Playwright-1.63-2EAD33?logo=playwright) ![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white) ![axe-core](https://img.shields.io/badge/a11y-axe--core-663399)

Techniques that go beyond click-and-assert: **automated accessibility audits**, **visual regression testing**, **network interception & API mocking**, and **state seeding** through custom fixtures. Targets Playwright's public demo apps (TodoMVC and an API-driven list).

## What this project demonstrates

| Technique | Where |
| --- | --- |
| WCAG 2.1 AA audits with `@axe-core/playwright`, results attached to the report | `tests/accessibility.spec.ts` |
| Keyboard-only usability check | `tests/accessibility.spec.ts` |
| Visual regression with `toHaveScreenshot` (element + full page), stable via Docker in CI | `tests/visual.spec.ts` |
| Mocking API responses with `page.route` + `route.fulfill` | `tests/network-mocking.spec.ts` |
| Patching a real response (`route.fetch` then modify) | `tests/network-mocking.spec.ts` |
| Error/empty-state testing (HTTP 500, empty list) | `tests/network-mocking.spec.ts` |
| Request assertions & blocking non-essential resources | `tests/network-mocking.spec.ts` |
| Seeding app state via `localStorage` + `addInitScript` (no slow UI setup) | `src/fixtures/test.ts` |
| Fixture **options** overridable per suite with `test.use()` | `initialState` fixture |
| Verifying persisted state directly from the browser | `TodoPage.storedTodos()` |
| CI in the official Playwright container, opt-in baseline regeneration | `.github/workflows/playwright.yml` |

## Example: seeding state instead of clicking through the UI

```ts
test.describe('with seeded state', () => {
  test.use({
    initialState: {
      todos: [
        { title: 'Triage bug reports', completed: false },
        { title: 'Update regression pack', completed: true },
      ],
    },
  });

  test('filter: Completed', async ({ todoPage }) => {
    await todoPage.filter('Completed');
    await expect(todoPage.titles).toHaveText(['Update regression pack']);
  });
});
```

## Example: mocking an API

```ts
await page.route('*/**/api/v1/fruits', (route) =>
  route.fulfill({ json: [{ name: 'Dragonfruit', id: 1 }] }),
);
await page.goto('/api-mocking/');
await expect(page.getByText('Dragonfruit')).toBeVisible();
```

## Getting started

```bash
npm ci
npx playwright install --with-deps chromium webkit
npm test
npm run test:a11y               # accessibility only
npm run test:visual             # visual regression only
npm run test:update-snapshots   # regenerate baselines after an intended UI change
```

Visual baselines are committed for Chromium on Linux. To regenerate them in the exact CI environment, run the workflow manually with **update_snapshots** enabled and download the `visual-baselines` artifact.
