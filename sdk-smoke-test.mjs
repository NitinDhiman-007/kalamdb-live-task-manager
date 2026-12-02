import { Auth, createClient } from '@kalamdb/client';

const url = process.env.KALAMDB_URL;
const token = process.env.KALAMDB_TOKEN;

if (!url || !token) {
  throw new Error('Missing KalamDB connection environment variables.');
}

const client = createClient({
  url,
  namespace: 'app',
  authProvider: async () => Auth.jwt(token),
});

try {
  console.log('Connecting to KalamDB through the JavaScript SDK...');

  const result = await client.query('SELECT CURRENT_USER()');

  console.log('SDK_QUERY_RESULT:');
  console.dir(result, { depth: 8 });

  if (result.status !== 'success') {
    throw new Error('The SDK query did not return a success status.');
  }

  console.log('SDK_QUERY_TEST: PASSED');
} catch (error) {
  console.error('SDK_QUERY_TEST: FAILED');
  console.error(error);
  process.exitCode = 1;
} finally {
  await client.disconnect().catch(() => {});
}
