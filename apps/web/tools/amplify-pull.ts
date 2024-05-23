import { execSync } from 'node:child_process';

import {
  AMPLIFY_APP_ID,
  AMPLIFY_BACKEND_APP_ID,
  AMPLIFY_BRANCH,
  AMPLIFY_SANDBOX_STACK_ID,
  AWS_PROFILE,
} from './aws-env';

const amplifyAppId = AMPLIFY_BACKEND_APP_ID || AMPLIFY_APP_ID;

// Run amplify outputs command to generate `amplify_outputs.json` file in `./src/__generated__` folder
const amplifyOutputsCommand = [
  'npx ampx generate outputs',
  '--outputs-version 1',
  '--out-dir ./src/__generated__',
  AWS_PROFILE ? `--profile ${AWS_PROFILE}` : '',
  AMPLIFY_SANDBOX_STACK_ID
    ? `--stack ${AMPLIFY_SANDBOX_STACK_ID}`
    : `--app-id ${amplifyAppId} --branch ${AMPLIFY_BRANCH}`,
];

execSync(amplifyOutputsCommand.join(' '), { stdio: 'inherit' });

// Run amplify generate client code command to generate `API.ts`, `queries.ts`, `mutations.ts`, and `subscriptions.ts`
// files in `./src/__generated__` folder
const amplifyGenerateClientCodeCommand = [
  'npx ampx generate graphql-client-code',
  '--out ./src/__generated__',
  '--format graphql-codegen',
  '--statement-target typescript',
  AWS_PROFILE ? `--profile ${AWS_PROFILE}` : '',
  AMPLIFY_SANDBOX_STACK_ID
    ? `--stack ${AMPLIFY_SANDBOX_STACK_ID}`
    : `--app-id ${amplifyAppId} --branch ${AMPLIFY_BRANCH}`,
];

execSync(amplifyGenerateClientCodeCommand.join(' '), { stdio: 'inherit' });
