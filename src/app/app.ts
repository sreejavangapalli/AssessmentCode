import { Component, computed, inject, signal } from '@angular/core';

import { TaskForm } from './components/task-form/task-form';
import { TaskItem } from './components/task-item/task-item';
import { TASK_STATUSES, Task, TaskDraft, TaskStatus } from './models/task.model';
import { TaskService } from './services/task.service';

type StatusFilter = TaskStatus | 'All';

@Component({
  selector: 'app-root',
  imports: [TaskForm, TaskItem],
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App {
  private readonly taskService = inject(TaskService);

  readonly statuses = TASK_STATUSES;
  readonly filters: StatusFilter[] = ['All', ...TASK_STATUSES];
  readonly tasks = this.taskService.tasks;
  readonly selectedFilter = signal<StatusFilter>('All');
  readonly editingTask = signal<Task | null>(null);

  readonly visibleTasks = computed(() => {
    const filter = this.selectedFilter();
    const tasks = this.tasks();
    return filter === 'All' ? tasks : tasks.filter((task) => task.status === filter);
  });

  readonly statusCounts = computed(() => this.taskService.countByStatus());

  onTaskSaved(draft: TaskDraft): void {
    const editing = this.editingTask();

    if (editing) {
      this.taskService.updateTask(editing.id, draft);
      this.editingTask.set(null);
      return;
    }

    this.taskService.addTask(draft);
  }

  onEditRequested(task: Task): void {
    this.editingTask.set(task);
  }

  onEditCancelled(): void {
    this.editingTask.set(null);
  }

  onStatusChanged(change: { id: string; status: TaskStatus }): void {
    this.taskService.updateStatus(change.id, change.status);
  }

  onDeleted(task: Task): void {
    const confirmed = globalThis.confirm(`Delete "${task.title}"? This cannot be undone.`);
    if (!confirmed) {
      return;
    }

    this.taskService.deleteTask(task.id);

    if (this.editingTask()?.id === task.id) {
      this.editingTask.set(null);
    }
  }

  setFilter(filter: StatusFilter): void {
    this.selectedFilter.set(filter);
  }

  countFor(filter: StatusFilter): number {
    return filter === 'All' ? this.statusCounts().All : this.statusCounts()[filter];
  }
}
