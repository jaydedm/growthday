import { config } from 'dotenv';
config({ path: ['.env', '.env.local'] });

export const {
  AWS_PROFILE = 'elrond-dev/gd-elrond',
  AWS_REGION = 'us-east-1',
  AMPLIFY_APP_ID = 'd185bfk6dggfpq',
  AMPLIFY_ENV_NAME = 'dev',
  APPSYNC_API_ID = 'kdkliwsxs5addhf4wv4p7unc64',
} = process.env;
