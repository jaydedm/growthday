import { config } from 'dotenv';
config({ path: ['.env', '.env.local'] });

export const {
  AWS_PROFILE = 'growthday_elrond-dev/gd-elrond',
  AWS_REGION = 'us-east-1',
  AMPLIFY_APP_ID = 'd36if3snfitqwc',
  AMPLIFY_ENV_NAME = 'dev',
  APPSYNC_API_ID = 'uc4vlqrlize3flt7fjhicw3urm',
} = process.env;
