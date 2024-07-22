import { execSync } from 'node:child_process';

import {
  AMPLIFY_APP_ID,
  AMPLIFY_BRANCH,
  AMPLIFY_SANDBOX_STACK_ID,
  AWS_PROFILE
} from './aws-env';

// Run amplify outputs command to generate `amplify_outputs.json` file in `./src/__generated__` folder
const amplifyOutputsCommand = [
  'npx ampx generate outputs',
  '--outputs-version 1',
  '--out-dir ./',
  AWS_PROFILE ? `--profile ${AWS_PROFILE}` : '',
  AMPLIFY_SANDBOX_STACK_ID
    ? `--stack ${AMPLIFY_SANDBOX_STACK_ID}`
    : `--app-id ${AMPLIFY_APP_ID} --branch ${AMPLIFY_BRANCH}`
];

execSync(amplifyOutputsCommand.join(' '), { stdio: 'inherit' });
