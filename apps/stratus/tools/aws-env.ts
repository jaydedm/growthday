import { config } from 'dotenv';

config({ path: ['.env', '.env.local'] });

const NIMBUS_DEV_APP_ID = 'd9hho3eated2o';

const DEFAULT_AWS_PROFILE = process.env.CI ? '' : 'elrond-dev/gd-elrond';

export const {
  AWS_PROFILE = DEFAULT_AWS_PROFILE,
  AWS_REGION = 'us-east-1',
  NIMBUS_APP_ID = NIMBUS_DEV_APP_ID,
  NIMBUS_BRANCH = 'main',
  NIMBUS_SANDBOX_STACK_ID = '',
  SANDBOX_IDENTIFIER = null
} = process.env;
