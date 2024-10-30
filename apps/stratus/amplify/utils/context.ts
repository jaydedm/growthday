import * as os from 'node:os';

/**
 * Retrieve naming values from CDK context for the Amplify backend.
 */
export function getCdkContext() {
  const cdkContextEnv = JSON.parse(process.env.CDK_CONTEXT_JSON ?? '{}');

  return {
    namespace: cdkContextEnv['amplify-backend-namespace'] || 'stratus',
    name: cdkContextEnv['amplify-backend-name'] || os.userInfo().username,
    type: cdkContextEnv['amplify-backend-type'] || 'branch'
  };
}
