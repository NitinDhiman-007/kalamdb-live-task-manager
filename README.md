# KalamDB Live Task Manager

A simple interactive Node.js application built with the KalamDB JavaScript SDK. It demonstrates CRUD operations, parameterized SQL queries, JWT authentication, and real-time live subscriptions.

## Tech Stack

- KalamDB Server: 0.7.1
- JavaScript SDK: @kalamdb/client 0.7.0-beta.0
- Node.js: v24
- JavaScript (ES Modules)
- PowerShell on Windows

## Features

- Connect to KalamDB using JWT authentication.
- View tasks from `app.tasks`.
- Create tasks using parameterized INSERT queries.
- Toggle task completion using parameterized UPDATE queries.
- Delete tasks using parameterized DELETE queries.
- Receive automatic updates through live subscriptions.

## Project Structure

```text
kalamdb-live-demo/
├── live-subscription.mjs
├── task-manager.mjs
├── parameter-test.mjs
├── query-test.mjs
├── sdk-smoke-test.mjs
├── package.json
├── package-lock.json
└── README.md
```

## Prerequisites

- Node.js
- npm
- Docker
- A running KalamDB server
- A configured KalamDB admin account

## Installation

```powershell
npm install
```

## Authentication Configuration

Set the server URL:

```powershell
$env:KALAMDB_URL = "http://127.0.0.1:2900"
```

Authenticate using your KalamDB admin credentials and set `KALAMDB_TOKEN` to the returned JWT access token.

Do not commit credentials or access tokens.

## Run the Application

```powershell
node .\task-manager.mjs
```

Interactive menu:

1. View tasks
2. Add task
3. Toggle task status
4. Delete task
5. Exit

## Live Subscription

The application subscribes to:

```sql
SELECT id, title, completed FROM app.tasks
```

Database changes are automatically reflected in the application output.

## Parameterized Queries

The application uses `$1`, `$2`, and other positional SQL parameters.

Example:

```javascript
await client.query(
  'SELECT * FROM app.tasks WHERE id = $1',
  ['task-001']
);
```

## Verified Tests

| Test | Result |
|---|---|
| SDK connection and JWT authentication | Passed |
| SQL query execution | Passed |
| Parameterized SQL (`$1`) | Passed |
| Read tasks | Passed |
| Create task | Passed |
| Update task status | Passed |
| Delete task | Passed |
| Real-time INSERT updates | Passed |
| Real-time UPDATE updates | Passed |
| Real-time DELETE updates | Passed |

## Compatibility Note

This project was tested with KalamDB Server `0.7.1` and JavaScript SDK `0.7.0-beta.0`. The SDK version was selected as an available compatibility candidate; it is not a claim of official version compatibility.

## Scope

This is a local learning and integration demo, not a production-ready application. It currently uses an admin JWT for local testing. Production deployment should use a dedicated least-privilege application identity and secure secret management.

## Author

Nitin Dhiman

## Database Schema Setup

Before running the application, create the namespace and user table:

```sql
CREATE NAMESPACE IF NOT EXISTS app;

CREATE TABLE IF NOT EXISTS app.tasks (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    completed BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT NOW()
) WITH (TYPE='USER');
``` 

The application expects the `app.tasks` table to exist before starting the Task Manager.

