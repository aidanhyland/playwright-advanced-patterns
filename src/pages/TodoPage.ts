import { type Locator, type Page } from '@playwright/test';

export const TODO_STORAGE_KEY = 'react-todos';

export interface Todo {
  title: string;
  completed: boolean;
}

export class TodoPage {
  readonly newTodo: Locator;
  readonly items: Locator;
  readonly titles: Locator;
  readonly counter: Locator;
  readonly toggleAll: Locator;
  readonly clearCompleted: Locator;

  constructor(private readonly page: Page) {
    this.newTodo = page.getByPlaceholder('What needs to be done?');
    this.items = page.getByTestId('todo-item');
    this.titles = page.getByTestId('todo-title');
    this.counter = page.getByTestId('todo-count');
    this.toggleAll = page.getByLabel('Mark all as complete');
    this.clearCompleted = page.getByRole('button', { name: 'Clear completed' });
  }

  async goto(): Promise<void> {
    await this.page.goto('/todomvc/');
  }

  async add(...titles: string[]): Promise<void> {
    for (const title of titles) {
      await this.newTodo.fill(title);
      await this.newTodo.press('Enter');
    }
  }

  item(title: string): Locator {
    return this.items.filter({ hasText: title });
  }

  async toggle(title: string): Promise<void> {
    await this.item(title).getByRole('checkbox').check();
  }

  async remove(title: string): Promise<void> {
    const item = this.item(title);
    await item.hover();
    await item.getByRole('button', { name: 'Delete' }).click();
  }

  async rename(from: string, to: string): Promise<void> {
    await this.item(from).dblclick();
    const editor = this.item(from).getByRole('textbox', { name: 'Edit' });
    await editor.fill(to);
    await editor.press('Enter');
  }

  async filter(name: 'All' | 'Active' | 'Completed'): Promise<void> {
    await this.page.getByRole('link', { name }).click();
  }

  /** Reads the app's persisted state straight from localStorage. */
  async storedTodos(): Promise<Todo[]> {
    return this.page.evaluate(
      (key) => JSON.parse(localStorage.getItem(key) ?? '[]') as Todo[],
      TODO_STORAGE_KEY,
    );
  }
}
