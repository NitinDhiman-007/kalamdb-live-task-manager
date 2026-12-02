import { Auth, createClient } from '@kalamdb/client';

const client = createClient({
  url: process.env.KALAMDB_URL,
  namespace: 'app',
  authProvider: async () => Auth.jwt(process.env.KALAMDB_TOKEN),
});

try {
  const result = await client.query(
    'SELECT $1 AS test_value',
    ['parameter-binding-works']
  );

  console.log('PARAMETER TEST RESULT:');
  console.dir(result, { depth: 5 });

  if (result.status === 'success') {
    console.log('PARAMETER_BINDING_TEST: PASSED');
  } else {
    console.log('PARAMETER_BINDING_TEST: FAILED');
  }
} catch (error) {
  console.error('PARAMETER_BINDING_TEST_ERROR:', error);
} finally {
  await client.disconnect();
}
