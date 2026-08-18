import { TestBed } from '@angular/core/testing';

import { TASK_STATUSES } from '../models/task.model';
import { TASK_STORAGE, TASK_STORAGE_KEY, TaskService } from './task.service';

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

describe('TaskService', () => {
  let service: TaskService;
  let storage: MemoryStorage;

  beforeEach(() => {
    storage = new MemoryStorage();

    TestBed.configureTestingModule({
      providers: [{ provide: TASK_STORAGE, useValue: storage }],
    });

    service = TestBed.inject(TaskService);
  });

  it('starts with an empty list', () => {
    expect(service.tasks()).toEqual([]);
  });

  it('adds a task and persists it to storage', () => {
    const task = service.addTask({
      title: ' Write tests ',
      description: 'Cover the service layer',
      status: 'New',
    });

    expect(task.title).toBe('Write tests');
    expect(service.tasks()).toHaveLength(1);

    const stored = JSON.parse(storage.getItem(TASK_STORAGE_KEY) ?? '[]');
    expect(stored[0].title).toBe('Write tests');
  });

  it('updates a task title and status', () => {
    const created = service.addTask({
      title: 'Draft PR',
      description: '',
      status: 'New',
    });

    const updated = service.updateTask(created.id, {
      title: 'Open PR',
      description: 'Ready for review',
      status: 'In Progress',
    });

    expect(updated?.title).toBe('Open PR');
    expect(updated?.status).toBe('In Progress');
    expect(service.tasks()[0].description).toBe('Ready for review');
  });

  it('updates only the status of an existing task', () => {
    const created = service.addTask({
      title: 'QA pass',
      description: 'Check the form',
      status: 'New',
    });

    const updated = service.updateStatus(created.id, 'Verified');

    expect(updated?.status).toBe('Verified');
    expect(service.tasks()[0].title).toBe('QA pass');
  });

  it('deletes a task', () => {
    const created = service.addTask({
      title: 'Temporary',
      description: '',
      status: 'Rejected',
    });

    expect(service.deleteTask(created.id)).toBe(true);
    expect(service.tasks()).toEqual([]);
  });

  it('counts tasks by status', () => {
    service.addTask({ title: 'One', description: '', status: 'New' });
    service.addTask({ title: 'Two', description: '', status: 'Completed' });
    service.addTask({ title: 'Three', description: '', status: 'Completed' });

    const counts = service.countByStatus();
    expect(counts.All).toBe(3);
    expect(counts.New).toBe(1);
    expect(counts.Completed).toBe(2);
    expect(counts['In Progress']).toBe(0);
    expect(TASK_STATUSES).toContain('Verified');
  });

  it('ignores invalid stored JSON and continues with an empty list', () => {
    storage.setItem(TASK_STORAGE_KEY, '{not-json');
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      providers: [{ provide: TASK_STORAGE, useValue: storage }],
    });

    const recovered = TestBed.inject(TaskService);
    expect(recovered.tasks()).toEqual([]);
  });
});
