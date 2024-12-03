import { config } from 'dotenv';

config({ path: ['.env', '.env.local'] });

const defaultAwsProfile = process.env.CI ? '' : 'elrond-dev/gd-elrond';

export const {
  AWS_PROFILE = defaultAwsProfile,
  AWS_REGION = 'us-east-1',
  NIMBUS_AMPLIFY_APP_ID = 'd9hho3eated2o',
  NIMBUS_AMPLIFY_BACKEND_APP_ID,
  NIMBUS_AMPLIFY_BRANCH = 'main',
  NIMBUS_AMPLIFY_SANDBOX_STACK_ID = ''
} = process.env;
