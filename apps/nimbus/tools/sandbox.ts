import { execSync } from 'node:child_process';
import { AWS_PROFILE } from './aws-env';

execSync(`npx ampx sandbox --profile ${AWS_PROFILE} --once`, {
  stdio: 'inherit'
});
