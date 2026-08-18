import { DatePipe } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';

import { TASK_STATUSES, Task, TaskStatus, isTaskStatus } from '../../models/task.model';

@Component({
  selector: 'app-task-item',
  imports: [DatePipe],
  templateUrl: './task-item.html',
  styleUrl: './task-item.scss',
})
export class TaskItem {
  readonly statuses = TASK_STATUSES;

  /** The to-do item to render. Property binding: `[task]="task"`. */
  @Input({ required: true }) task!: Task;

  /** Asks the parent to open this task in the edit form. */
  @Output() editRequested = new EventEmitter<Task>();

  /** Asks the parent to delete this task. */
  @Output() deleted = new EventEmitter<Task>();

  /** Asks the parent to persist a status change from the dropdown. */
  @Output() statusChanged = new EventEmitter<{ id: string; status: TaskStatus }>();

  statusClass(status: TaskStatus): string {
    return `status-${status.toLowerCase().replaceAll(' ', '-')}`;
  }

  onStatusChange(event: Event): void {
    const value = (event.target as HTMLSelectElement).value;
    if (isTaskStatus(value) && value !== this.task.status) {
      this.statusChanged.emit({ id: this.task.id, status: value });
    }
  }

  onEdit(): void {
    this.editRequested.emit(this.task);
  }

  onDelete(): void {
    this.deleted.emit(this.task);
  }
}
