import { ComponentFixture, TestBed } from '@angular/core/testing';

import { App } from './app';
import { TASK_STORAGE } from './services/task.service';

class MemoryStorage implements Storage {
  private readonly store = new Map<string, string>();

  get length(): number {
    return this.store.size;
  }

  clear(): void {
    this.store.clear();
  }

  getItem(key: string): string | null {
    return this.store.get(key) ?? null;
  }

  key(index: number): string | null {
    return [...this.store.keys()][index] ?? null;
  }

  removeItem(key: string): void {
    this.store.delete(key);
  }

  setItem(key: string, value: string): void {
    this.store.set(key, value);
  }
}

describe('App', () => {
  let fixture: ComponentFixture<App>;
  let compiled: HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [{ provide: TASK_STORAGE, useValue: new MemoryStorage() }],
    }).compileComponents();

    fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    compiled = fixture.nativeElement as HTMLElement;
  });

  it('creates the app', () => {
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('renders the main heading', () => {
    expect(compiled.querySelector('h1')?.textContent).toContain('Simple to-do list');
  });

  it('adds a task from the reactive form', async () => {
    const titleInput = compiled.querySelector('#task-title') as HTMLInputElement;
    const form = compiled.querySelector('form') as HTMLFormElement;

    titleInput.value = 'Practice data binding';
    titleInput.dispatchEvent(new Event('input'));
    form.dispatchEvent(new Event('submit'));
    await fixture.whenStable();

    expect(compiled.querySelector('app-task-item h3')?.textContent).toContain('Practice data binding');
    expect(compiled.querySelector('.empty')).toBeNull();
  });

  it('shows an empty state before any tasks exist', () => {
    expect(compiled.querySelector('.empty')?.textContent).toContain('Add a task');
  });
});
