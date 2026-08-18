# Simple To-Do List

Angular coding exercise: a small to-do app that can create, edit, update status, and delete tasks. Data is stored in the browser with `localStorage`.

## Features

- Display a list of to-do items
- Add a new task with a reactive form
- Edit a task, including its status
- Delete a task (with confirmation)
- Statuses: **New**, **In Progress**, **Rejected**, **Verified**, **Completed**
- Optional status filters and per-status counts
- Tasks persist across page reloads

## Run locally

```bash
npm install
npm start
```

Then open http://localhost:4200.

```bash
npm test          # unit tests (Vitest)
npm run build     # production build
```

Requires Node.js 20.19+ or 22.12+.

## Project structure

| Path | Role |
| --- | --- |
| `src/app/app.ts` | Main component / application entry point |
| `src/app/components/task-item/` | Reusable task component (`@Input` / `@Output`) |
| `src/app/components/task-form/` | Add / edit form using Angular reactive forms |
| `src/app/services/task.service.ts` | Task CRUD and `localStorage` persistence |
| `src/app/models/task.model.ts` | Task model and allowed statuses |

## Evaluation mapping

- **Property binding:** `[task]="task"`, `[taskToEdit]="editingTask()"`, `[value]="task.status"`, `[class.active]`
- **Event binding:** `(saved)`, `(editRequested)`, `(deleted)`, `(statusChanged)`, `(click)`, `(change)`, `(ngSubmit)`
- **Angular forms:** `FormBuilder` + `ReactiveFormsModule` with required/min/max validators
- **Reusable components:** `TaskItem` receives a task through `@Input` and notifies the parent through `@Output` emitters
- **Unit tests:** service, task item, task form, and main app specs

## Storage

Tasks are saved under the `todo-list.tasks` key in `localStorage`. `TaskService` reads that key on startup and writes after every add, update, or delete.
