import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Task, TaskDraft } from '../../models/task.model';
import { TaskForm } from './task-form';

describe('TaskForm', () => {
  let fixture: ComponentFixture<TaskForm>;
  let component: TaskForm;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TaskForm],
    }).compileComponents();

    fixture = TestBed.createComponent(TaskForm);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('starts in add mode with an empty title', () => {
    expect(component.isEditing).toBe(false);
    expect(component.taskForm.controls.title.value).toBe('');
    expect(component.taskForm.controls.status.value).toBe('New');
  });

  it('does not emit saved when the title is missing', () => {
    const emitted: TaskDraft[] = [];
    component.saved.subscribe((value) => emitted.push(value));

    component.taskForm.patchValue({ title: '' });
    component.onSubmit();

    expect(component.taskForm.invalid).toBe(true);
    expect(emitted).toEqual([]);
  });

  it('emits a draft when a valid new task is submitted', () => {
    const emitted: TaskDraft[] = [];
    component.saved.subscribe((value) => emitted.push(value));

    component.taskForm.setValue({
      title: 'Ship the assessment',
      description: 'Include unit tests',
      status: 'In Progress',
    });
    component.onSubmit();

    expect(emitted).toEqual([
      {
        title: 'Ship the assessment',
        description: 'Include unit tests',
        status: 'In Progress',
      },
    ]);
  });

  it('patches the form when taskToEdit is provided', async () => {
    const existing: Task = {
      id: 'task-9',
      title: 'Existing task',
      description: 'Needs a status update',
      status: 'Verified',
      createdAt: '2026-08-18T12:00:00.000Z',
      updatedAt: '2026-08-18T12:00:00.000Z',
    };

    fixture.componentRef.setInput('taskToEdit', existing);
    fixture.detectChanges();
    await fixture.whenStable();

    expect(component.isEditing).toBe(true);
    expect(component.taskForm.controls.title.value).toBe('Existing task');
    expect(component.taskForm.controls.status.value).toBe('Verified');
    expect((fixture.nativeElement as HTMLElement).querySelector('h2')?.textContent).toContain(
      'Edit task',
    );
  });
});
