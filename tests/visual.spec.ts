import { test, expect } from '../src/fixtures/test';

test.describe('Visual regression @visual', () => {
  test.use({
    initialState: {
      todos: [
        { title: 'Design review', completed: false },
        { title: 'Snapshot baseline', completed: true },
        { title: 'Ship it', completed: false },
      ],
    },
    viewport: { width: 1280, height: 720 },
  });

  test('todo list matches baseline', async ({ todoPage }) => {
    await expect(todoPage.items).toHaveCount(3);
    await expect(todoPage.items.first().locator('..')).toHaveScreenshot('todo-list.png');
  });

  test('completed filter matches baseline', async ({ page, todoPage }) => {
    await todoPage.filter('Completed');
    await expect(todoPage.items).toHaveCount(1);
    await expect(page).toHaveScreenshot('completed-filter.png', { fullPage: true });
  });
});
