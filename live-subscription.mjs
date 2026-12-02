import { Auth, createClient } from '@kalamdb/client';

const client = createClient({
  url: process.env.KALAMDB_URL,
  namespace: 'app',
  authProvider: async () => Auth.jwt(process.env.KALAMDB_TOKEN),
});

let stopSubscription;

function convertValue(value) {
  if (value == null) return null;
  return value.toJson();
}

try {
  console.log('Connecting to KalamDB...');
  console.log('Starting live task subscription...');

  stopSubscription = await client.live(
    'SELECT id, title, completed FROM app.tasks',
    (rows) => {
      const tasks = rows.map((row) => ({
        id: convertValue(row.id),
        title: convertValue(row.title),
        completed: convertValue(row.completed),
      }));

      console.clear();
      console.log('================================');
      console.log('       KALAMDB LIVE TASKS');
      console.log('================================');

      if (tasks.length === 0) {
        console.log('No tasks found.');
      } else {
        console.table(tasks);
      }

      console.log('Listening for database changes...');
    },
    {
      limit: 100,
      onError: (error) => {
        console.error('LIVE SUBSCRIPTION ERROR:', error);
      },
    }
  );

  console.log('LIVE_SUBSCRIPTION_STARTED');
  console.log('Press Ctrl+C to stop.');

  await new Promise((resolve) => {
    process.once('SIGINT', resolve);
  });
} catch (error) {
  console.error('LIVE_SUBSCRIPTION_FAILED:', error);
  process.exitCode = 1;
} finally {
  if (stopSubscription) {
    await stopSubscription().catch(console.error);
  }

  await client.disconnect().catch(console.error);
  console.log('Subscription stopped.');
}
