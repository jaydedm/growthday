import { execSync } from 'node:child_process';
import { AWS_PROFILE, SANDBOX_IDENTIFIER } from './aws-env';

execSync(
  `npx ampx sandbox delete --profile ${AWS_PROFILE} --once ${
    SANDBOX_IDENTIFIER ? ` --identifier ${SANDBOX_IDENTIFIER}` : ``
  }`,
  {
    stdio: 'inherit'
  }
);
