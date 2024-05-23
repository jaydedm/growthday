import { config } from 'dotenv';
config({ path: ['.env', '.env.local'] });

const defaultAwsProfile = process.env.CI ? '' : 'elrond-dev/gd-elrond';

export const {
  AWS_PROFILE = defaultAwsProfile,
  AWS_REGION = 'us-east-1',
  AMPLIFY_APP_ID = 'd9hho3eated2o',
  AMPLIFY_BACKEND_APP_ID,
  AMPLIFY_BRANCH = 'main',
  AMPLIFY_SANDBOX_STACK_ID = '',
} = process.env;
