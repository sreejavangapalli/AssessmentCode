import { Component, EventEmitter, Input, OnChanges, Output, SimpleChanges, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';

import { TASK_STATUSES, Task, TaskDraft, TaskStatus } from '../../models/task.model';

@Component({
  selector: 'app-task-form',
  imports: [ReactiveFormsModule],
  templateUrl: './task-form.html',
  styleUrl: './task-form.scss',
})
export class TaskForm implements OnChanges {
  private readonly formBuilder = inject(FormBuilder);

  readonly statuses = TASK_STATUSES;

  /**
   * When set, the form switches to edit mode and is patched with the task values.
   * Property binding: `[taskToEdit]="editingTask()"`.
   */
  @Input() taskToEdit: Task | null = null;

  /** Emits a validated draft when the user submits the reactive form. */
  @Output() saved = new EventEmitter<TaskDraft>();

  /** Emits when the user cancels an in-progress edit. */
  @Output() cancelled = new EventEmitter<void>();

  protected readonly taskForm = this.formBuilder.nonNullable.group({
    title: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(80)]],
    description: ['', [Validators.maxLength(400)]],
    status: this.formBuilder.nonNullable.control<TaskStatus>('New', Validators.required),
  });

  protected submitted = false;

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['taskToEdit']) {
      this.populateForm(this.taskToEdit);
    }
  }

  get isEditing(): boolean {
    return this.taskToEdit !== null;
  }

  get titleControl() {
    return this.taskForm.controls.title;
  }

  get descriptionControl() {
    return this.taskForm.controls.description;
  }

  onSubmit(): void {
    this.submitted = true;

    if (this.taskForm.invalid) {
      this.taskForm.markAllAsTouched();
      return;
    }

    this.saved.emit(this.taskForm.getRawValue());

    if (!this.isEditing) {
      this.resetForm();
    }
  }

  onCancel(): void {
    this.resetForm();
    this.cancelled.emit();
  }

  private populateForm(task: Task | null): void {
    this.submitted = false;

    if (!task) {
      this.taskForm.reset({
        title: '',
        description: '',
        status: 'New',
      });
      return;
    }

    this.taskForm.reset({
      title: task.title,
      description: task.description,
      status: task.status,
    });
  }

  private resetForm(): void {
    this.submitted = false;
    this.taskForm.reset({
      title: '',
      description: '',
      status: 'New',
    });
  }
}
