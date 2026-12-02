import { Auth, createClient } from '@kalamdb/client';
import { createInterface } from 'node:readline/promises';
import { stdin as input, stdout as output } from 'node:process';
import { randomUUID } from 'node:crypto';

const client = createClient({
  url: process.env.KALAMDB_URL,
  namespace: 'app',
  authProvider: async () => Auth.jwt(process.env.KALAMDB_TOKEN),
});

const rl = createInterface({ input, output });

let stopSubscription;
let tasks = [];
let shuttingDown = false;

function valueOf(value) {
  if (value == null) return null;
  if (typeof value.toJson === 'function') return value.toJson();
  return value;
}

function displayTasks() {
  console.log('\n========== KALAMDB TASK MANAGER ==========');

  if (tasks.length === 0) {
    console.log('No tasks found.');
  } else {
    console.table(
      tasks.map((task) => ({
        id: valueOf(task.id),
        title: valueOf(task.title),
        completed: valueOf(task.completed),
      }))
    );
  }

  console.log('==========================================\n');
}

async function refreshTasks() {
  tasks = await client.queryAll(
    'SELECT id, title, completed FROM app.tasks'
  );
  displayTasks();
}

async function addTask() {
  const title = (await rl.question('Enter task title: ')).trim();

  if (!title) {
    console.log('Task title cannot be empty.');
    return;
  }

  const id = randomUUID();

  const result = await client.query(
    'INSERT INTO app.tasks (id, title, completed) VALUES ($1, $2, $3)',
    [id, title, false]
  );

  console.log('ADD RESULT:', result.status);
}

async function toggleTask() {
  const id = (await rl.question('Enter task ID: ')).trim();

  const task = await client.queryOne(
    'SELECT id, completed FROM app.tasks WHERE id = $1',
    [id]
  );

  if (!task) {
    console.log('Task not found.');
    return;
  }

  const current = valueOf(task.completed);
  const next = current === true || current === 'true' ? false : true;

  const result = await client.query(
    'UPDATE app.tasks SET completed = $1 WHERE id = $2',
    [next, id]
  );

  console.log('UPDATE RESULT:', result.status);
}

async function deleteTask() {
  const id = (await rl.question('Enter task ID to delete: ')).trim();

  const result = await client.query(
    'DELETE FROM app.tasks WHERE id = $1',
    [id]
  );

  console.log('DELETE RESULT:', result.status);
}

async function main() {
  console.log('Connecting to KalamDB...');

  stopSubscription = await client.live(
    'SELECT id, title, completed FROM app.tasks',
    (rows) => {
      tasks = rows;
      displayTasks();
    },
    {
      limit: 100,
      onError: (error) => {
        console.error('LIVE SUBSCRIPTION ERROR:', error);
      },
    }
  );

  console.log('LIVE_SUBSCRIPTION_STARTED');

  while (!shuttingDown) {
    console.log('\n1. View tasks');
    console.log('2. Add task');
    console.log('3. Toggle task status');
    console.log('4. Delete task');
    console.log('5. Exit');

    const choice = (await rl.question('\nChoose an option: ')).trim();

    try {
      switch (choice) {
        case '1':
          await refreshTasks();
          break;
        case '2':
          await addTask();
          break;
        case '3':
          await toggleTask();
          break;
        case '4':
          await deleteTask();
          break;
        case '5':
          shuttingDown = true;
          break;
        default:
          console.log('Invalid option. Choose 1-5.');
      }
    } catch (error) {
      console.error('OPERATION FAILED:', error.message);
    }
  }
}

try {
  await main();
} catch (error) {
  console.error('APPLICATION ERROR:', error);
  process.exitCode = 1;
} finally {
  if (stopSubscription) {
    await stopSubscription().catch(console.error);
  }

  rl.close();
  await client.disconnect().catch(console.error);
  console.log('Task Manager stopped.');
}
