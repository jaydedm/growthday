import { execSync } from 'node:child_process';
import { AWS_PROFILE, SANDBOX_IDENTIFER } from './aws-env';

execSync(
  `npx ampx sandbox --profile ${AWS_PROFILE} --once ${
    SANDBOX_IDENTIFER ? ` --identifier ${SANDBOX_IDENTIFER}` : ``
  }`,
  {
    stdio: 'inherit'
  }
);
