import { execSync } from 'node:child_process';

import {
  NIMBUS_AMPLIFY_APP_ID,
  NIMBUS_AMPLIFY_BACKEND_APP_ID,
  NIMBUS_AMPLIFY_BRANCH,
  NIMBUS_AMPLIFY_SANDBOX_STACK_ID,
  AWS_PROFILE
} from './aws-env';

const amplifyAppId = NIMBUS_AMPLIFY_BACKEND_APP_ID || NIMBUS_AMPLIFY_APP_ID;
const amplifyBranch = NIMBUS_AMPLIFY_BRANCH;
const amplifySandboxStackId = NIMBUS_AMPLIFY_SANDBOX_STACK_ID;

// Run amplify outputs command to generate `amplify_outputs.json`
// The output file is used to pass nimbus GraphQL endpoint and public key
const amplifyOutputsCommand = [
  'npx ampx generate outputs',
  '--outputs-version 1',
  '--out-dir ./amplify/generated',
  AWS_PROFILE ? `--profile ${AWS_PROFILE}` : '',
  amplifySandboxStackId
    ? `--stack ${amplifySandboxStackId}`
    : `--app-id ${amplifyAppId} --branch ${amplifyBranch}`
];

execSync(amplifyOutputsCommand.join(' '), { stdio: 'inherit' });
