import { Injectable, InjectionToken, inject, signal } from '@angular/core';

import { Task, TaskDraft, TaskStatus, isTaskStatus } from '../models/task.model';

export const TASK_STORAGE_KEY = 'todo-list.tasks';

export const TASK_STORAGE = new InjectionToken<Storage>('TASK_STORAGE', {
  providedIn: 'root',
  factory: () => globalThis.localStorage,
});

@Injectable({
  providedIn: 'root',
})
export class TaskService {
  private readonly storage = inject(TASK_STORAGE);
  private readonly tasksSignal = signal<Task[]>(this.readFromStorage());

  /** Read-only view of the current task list. */
  readonly tasks = this.tasksSignal.asReadonly();

  addTask(draft: TaskDraft): Task {
    const now = new Date().toISOString();
    const task: Task = {
      id: globalThis.crypto.randomUUID(),
      title: draft.title.trim(),
      description: draft.description.trim(),
      status: draft.status,
      createdAt: now,
      updatedAt: now,
    };

    this.tasksSignal.update((tasks) => [task, ...tasks]);
    this.persist();
    return task;
  }

  updateTask(id: string, draft: TaskDraft): Task | null {
    let updated: Task | null = null;
    const now = new Date().toISOString();

    this.tasksSignal.update((tasks) =>
      tasks.map((task) => {
        if (task.id !== id) {
          return task;
        }

        updated = {
          ...task,
          title: draft.title.trim(),
          description: draft.description.trim(),
          status: draft.status,
          updatedAt: now,
        };
        return updated;
      }),
    );

    if (updated) {
      this.persist();
    }

    return updated;
  }

  updateStatus(id: string, status: TaskStatus): Task | null {
    const task = this.tasksSignal().find((item) => item.id === id);
    if (!task) {
      return null;
    }

    return this.updateTask(id, {
      title: task.title,
      description: task.description,
      status,
    });
  }

  deleteTask(id: string): boolean {
    const exists = this.tasksSignal().some((task) => task.id === id);
    if (!exists) {
      return false;
    }

    this.tasksSignal.update((tasks) => tasks.filter((task) => task.id !== id));
    this.persist();
    return true;
  }

  countByStatus(): Record<TaskStatus | 'All', number> {
    const counts = {
      All: this.tasksSignal().length,
      New: 0,
      'In Progress': 0,
      Rejected: 0,
      Verified: 0,
      Completed: 0,
    } satisfies Record<TaskStatus | 'All', number>;

    for (const task of this.tasksSignal()) {
      counts[task.status] += 1;
    }

    return counts;
  }

  private persist(): void {
    this.storage.setItem(TASK_STORAGE_KEY, JSON.stringify(this.tasksSignal()));
  }

  private readFromStorage(): Task[] {
    const raw = this.storage.getItem(TASK_STORAGE_KEY);
    if (!raw) {
      return [];
    }

    try {
      const parsed: unknown = JSON.parse(raw);
      if (!Array.isArray(parsed)) {
        return [];
      }

      return parsed.filter(isStoredTask);
    } catch {
      return [];
    }
  }
}

function isStoredTask(value: unknown): value is Task {
  if (typeof value !== 'object' || value === null) {
    return false;
  }

  const candidate = value as Partial<Task>;
  return (
    typeof candidate.id === 'string' &&
    typeof candidate.title === 'string' &&
    typeof candidate.description === 'string' &&
    typeof candidate.createdAt === 'string' &&
    typeof candidate.updatedAt === 'string' &&
    typeof candidate.status === 'string' &&
    isTaskStatus(candidate.status)
  );
}
