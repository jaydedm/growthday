import { config } from 'dotenv';
config({ path: ['.env', '.env.local'] });

const defaultAwsProfile = process.env.CI ? '' : 'elrond-dev/gd-elrond';

export const {
  AWS_PROFILE = defaultAwsProfile,
  AWS_REGION = 'us-east-1',
  SANDBOX_IDENTIFIER
} = process.env;
