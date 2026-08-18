import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Task } from '../../models/task.model';
import { TaskItem } from './task-item';

describe('TaskItem', () => {
  let fixture: ComponentFixture<TaskItem>;
  let component: TaskItem;

  const task: Task = {
    id: 'task-1',
    title: 'Review pull request',
    description: 'Check forms and bindings',
    status: 'In Progress',
    createdAt: '2026-08-18T12:00:00.000Z',
    updatedAt: '2026-08-18T12:00:00.000Z',
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TaskItem],
    }).compileComponents();

    fixture = TestBed.createComponent(TaskItem);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('task', task);
    await fixture.whenStable();
  });

  it('renders the task title, description, and status', () => {
    const compiled = fixture.nativeElement as HTMLElement;

    expect(compiled.querySelector('h3')?.textContent).toContain('Review pull request');
    expect(compiled.querySelector('.description')?.textContent).toContain('Check forms and bindings');
    expect(compiled.querySelector('.badge')?.textContent).toContain('In Progress');
  });

  it('emits editRequested when Edit is clicked', () => {
    const emitted: Task[] = [];
    component.editRequested.subscribe((value) => emitted.push(value));

    const editButton = (fixture.nativeElement as HTMLElement).querySelector(
      'button.ghost',
    ) as HTMLButtonElement;
    editButton.click();

    expect(emitted).toEqual([task]);
  });

  it('emits deleted when Delete is clicked', () => {
    const emitted: Task[] = [];
    component.deleted.subscribe((value) => emitted.push(value));

    const deleteButton = (fixture.nativeElement as HTMLElement).querySelector(
      'button.danger',
    ) as HTMLButtonElement;
    deleteButton.click();

    expect(emitted).toEqual([task]);
  });

  it('emits statusChanged when a new status is selected', () => {
    const emitted: Array<{ id: string; status: string }> = [];
    component.statusChanged.subscribe((value) => emitted.push(value));

    const select = (fixture.nativeElement as HTMLElement).querySelector('select') as HTMLSelectElement;
    select.value = 'Completed';
    select.dispatchEvent(new Event('change'));

    expect(emitted).toEqual([{ id: 'task-1', status: 'Completed' }]);
  });
});
