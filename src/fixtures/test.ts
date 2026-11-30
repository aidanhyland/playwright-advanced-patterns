import { test as base, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { TodoPage, TODO_STORAGE_KEY, type Todo } from '../pages/TodoPage';

type Fixtures = {
  todoPage: TodoPage;
  /**
   * State to pre-load into localStorage before the app boots. Override with test.use().
   * Wrapped in an object because test.use() treats a bare array as a [value, options] tuple.
   */
  initialState: { todos: Todo[] };
  /** Pre-configured axe scanner (WCAG 2.1 A/AA). */
  makeAxeBuilder: () => AxeBuilder;
};

export const test = base.extend<Fixtures>({
  initialState: [{ todos: [] }, { option: true }],

  todoPage: async ({ page, initialState }, use) => {
    if (initialState.todos.length) {
      // Seed state directly instead of clicking through the UI — fast and deterministic.
      await page.addInitScript(
        ([key, todos]) => {
          if (!window.sessionStorage.getItem('seeded')) {
            window.localStorage.setItem(key, JSON.stringify(todos.map((t, i) => ({ id: `seed-${i}`, ...t }))));
            window.sessionStorage.setItem('seeded', '1');
          }
        },
        [TODO_STORAGE_KEY, initialState.todos] as const,
      );
    }
    const todoPage = new TodoPage(page);
    await todoPage.goto();
    await use(todoPage);
  },

  makeAxeBuilder: async ({ page }, use) => {
    await use(() => new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']));
  },
});

export { expect };
