# Data model

All application data is local and lives in one persisted object under `localStorage` key `taskboard-storage-v1`. The logical model is normalized: projects own columns and labels; tasks reference a project, a column, and zero or more labels.

## Entity relationships

```mermaid
erDiagram
  PROJECT ||--o{ COLUMN : contains
  PROJECT ||--o{ LABEL : defines
  PROJECT ||--o{ TASK : groups
  COLUMN ||--o{ TASK : holds
  TASK ||--o{ SUBTASK : checklist
  TASK ||--o{ COMMENT : discussion
  TASK }o--o{ LABEL : tagged_by

  PROJECT {
    string id PK
    string name
    string description
    string color
    string status
    string dueDate
    string[] columnOrder
    string createdAt
  }
  COLUMN {
    string id PK
    string projectId FK
    string title
    int wipLimit
    int order
  }
  TASK {
    string id PK
    string projectId FK
    string columnId FK
    string title
    string description
    string priority
    string assignee
    string[] labelIds FK
    string dueDate
    int order
    boolean archived
    string createdAt
    string updatedAt
  }
  SUBTASK {
    string id PK
    string taskId FK
    string title
    boolean done
  }
  COMMENT {
    string id PK
    string taskId FK
    string body
    string createdAt
  }
  LABEL {
    string id PK
    string projectId FK
    string name
    string color
  }
```

`Subtask` and `Comment` are embedded arrays inside `Task`; the diagram shows them as entities for clarity. `labelIds` is the join relation and is kept on the task for simple filtering.

## Enums

| Field                 | Values                            |
| --------------------- | --------------------------------- |
| `Project.status`      | `active`, `archived`              |
| `Task.priority`       | `low`, `medium`, `high`, `urgent` |
| `Settings.theme`      | `light`, `dark`, `system`         |
| `Settings.density`    | `comfortable`, `compact`          |
| `Settings.dateFormat` | `iso`, `short`, `relative`        |

## Store shape

```ts
interface PersistedState {
  projects: Project[];
  columns: Column[];
  tasks: Task[];
  labels: Label[];
  settings: Settings;
  schemaVersion: number;
}
```

Actions and transient hydration state are part of the Zustand store but are excluded from persistence by `partialize`.

## Validation and migration

- `src/lib/schema.ts` defines zod schemas for every entity and `parseState()` for strict import validation.
- `src/lib/migrate.ts` steps legacy data forward to `CURRENT_SCHEMA_VERSION` and falls back to `createSeedState()` if validation fails.
- Every storage read/write is wrapped in `try/catch`; blocked storage behaves like empty storage.
- Import JSON calls `parseState()` before `replaceState()` so a malformed file never wipes valid data.

## Seed data

`createSeedState()` returns three projects (`atlas-api`, `marketing-site`, `q4-research`), twelve columns, eleven labels, 35 realistic tasks, subtasks, and comments. Several tasks are overdue relative to December 2026, and a few archived tasks exercise filters. The function builds fresh objects on every call so reset and tests never share mutable state.
