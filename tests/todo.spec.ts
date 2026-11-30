import { test, expect } from '../src/fixtures/test';

test.describe('Todo app — functional', () => {
  test('adds todos and shows the remaining count', async ({ todoPage }) => {
    await todoPage.add('Write test plan', 'Automate smoke suite');
    await expect(todoPage.titles).toHaveText(['Write test plan', 'Automate smoke suite']);
    await expect(todoPage.counter).toHaveText('2 items left');
  });

  test('ignores empty and whitespace-only input', async ({ todoPage }) => {
    await todoPage.add('   ');
    await expect(todoPage.items).toHaveCount(0);
  });

  test('trims surrounding whitespace', async ({ todoPage }) => {
    await todoPage.add('   Review PR   ');
    await expect(todoPage.titles).toHaveText(['Review PR']);
  });

  test('edits a todo with double-click', async ({ todoPage }) => {
    await todoPage.add('Fix flaky test');
    await todoPage.rename('Fix flaky test', 'Fix flaky login test');
    await expect(todoPage.titles).toHaveText(['Fix flaky login test']);
  });

  test('state is persisted to localStorage', async ({ page, todoPage }) => {
    await todoPage.add('Persist me');
    await todoPage.toggle('Persist me');
    expect(await todoPage.storedTodos()).toEqual([expect.objectContaining({ title: 'Persist me', completed: true })]);
    await page.reload();
    await expect(todoPage.item('Persist me')).toHaveClass(/completed/);
  });
});

test.describe('Todo app — with seeded state', () => {
  test.use({
    initialState: {
      todos: [
        { title: 'Triage bug reports', completed: false },
        { title: 'Update regression pack', completed: true },
        { title: 'Release sign-off', completed: false },
      ],
    },
  });

  test('loads seeded todos without UI setup', async ({ todoPage }) => {
    await expect(todoPage.items).toHaveCount(3);
    await expect(todoPage.counter).toHaveText('2 items left');
  });

  const filters = [
    { filter: 'Active', expected: ['Triage bug reports', 'Release sign-off'] },
    { filter: 'Completed', expected: ['Update regression pack'] },
    { filter: 'All', expected: ['Triage bug reports', 'Update regression pack', 'Release sign-off'] },
  ] as const;

  for (const { filter, expected } of filters) {
    test(`filter: ${filter}`, async ({ todoPage }) => {
      await todoPage.filter(filter);
      await expect(todoPage.titles).toHaveText([...expected]);
    });
  }

  test('clear completed removes only completed todos', async ({ todoPage }) => {
    await todoPage.clearCompleted.click();
    await expect(todoPage.titles).toHaveText(['Triage bug reports', 'Release sign-off']);
  });

  test('mark all as complete', async ({ todoPage }) => {
    await todoPage.toggleAll.check();
    await expect(todoPage.counter).toHaveText('0 items left');
  });

  test('delete a todo', async ({ todoPage }) => {
    await todoPage.remove('Release sign-off');
    await expect(todoPage.items).toHaveCount(2);
  });
});
