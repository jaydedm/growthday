import { execSync } from 'node:child_process';

import {
  NIMBUS_APP_ID,
  NIMBUS_BRANCH,
  NIMBUS_SANDBOX_STACK_ID,
  AWS_PROFILE
} from './aws-env';

// Run amplify outputs command to generate `amplify_outputs.json`
// The output file is used to pass nimbus GraphQL endpoint and public key
const amplifyOutputsCommand = [
  'npx ampx generate outputs',
  '--outputs-version 1',
  '--out-dir ./amplify/generated',
  AWS_PROFILE ? `--profile ${AWS_PROFILE}` : '',
  NIMBUS_SANDBOX_STACK_ID
    ? `--stack ${NIMBUS_SANDBOX_STACK_ID}`
    : `--app-id ${NIMBUS_APP_ID} --branch ${NIMBUS_BRANCH}`
];

execSync(amplifyOutputsCommand.join(' '), { stdio: 'inherit' });
