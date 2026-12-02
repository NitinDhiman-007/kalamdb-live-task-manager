import { Auth, createClient } from '@kalamdb/client';

const client = createClient({
  url: process.env.KALAMDB_URL,
  namespace: 'app',
  authProvider: async () => Auth.jwt(process.env.KALAMDB_TOKEN),
});

try {
  const rows = await client.queryAll(
    'SELECT id, title, completed FROM app.tasks'
  );

  console.log('QUERY ALL RESULT:');
  console.dir(rows, { depth: 6 });

  console.log('QUERY_ALL_TEST: PASSED');
} catch (error) {
  console.error('QUERY_ALL_TEST_ERROR:', error);
} finally {
  await client.disconnect();
}
