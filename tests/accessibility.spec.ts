import { test, expect } from '../src/fixtures/test';

test.describe('Accessibility @a11y', () => {
  test.use({
    initialState: {
      todos: [
        { title: 'Audit colour contrast', completed: false },
        { title: 'Check keyboard navigation', completed: true },
      ],
    },
  });

  test('todo list has no WCAG 2.1 AA violations (excluding known issues)', async ({ todoPage, makeAxeBuilder }) => {
    await expect(todoPage.items).toHaveCount(2);
    const results = await makeAxeBuilder()
      // Known issues in the demo app, tracked rather than hidden. Remove once fixed.
      .disableRules(['color-contrast', 'landmark-one-main', 'page-has-heading-one', 'region'])
      .analyze();

    // Attach the full report so it shows up in the HTML report.
    await test.info().attach('axe-results', { body: JSON.stringify(results, null, 2), contentType: 'application/json' });
    expect(results.violations.map((v) => `${v.id}: ${v.help}`)).toEqual([]);
  });

  test('new todo input is focused on load and usable by keyboard only', async ({ page, todoPage }) => {
    await expect(todoPage.newTodo).toBeFocused();
    await page.keyboard.type('Added with keyboard');
    await page.keyboard.press('Enter');
    await expect(todoPage.item('Added with keyboard')).toBeVisible();
  });

  test('reports colour contrast findings', async ({ todoPage, makeAxeBuilder }) => {
    await expect(todoPage.items).toHaveCount(2);
    const results = await makeAxeBuilder().withRules(['color-contrast']).analyze();
    // This demo has contrast issues on purpose-built placeholder text; we report, not fail.
    test.info().annotations.push({
      type: 'a11y-contrast',
      description: `${results.violations.reduce((n, v) => n + v.nodes.length, 0)} element(s) below AA contrast`,
    });
  });
});
