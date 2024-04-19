import { execSync } from "node:child_process";
import { AWS_PROFILE, AWS_REGION } from "./aws-env";

execSync(
  `npx amplify sandbox --profile ${AWS_PROFILE} --region ${AWS_REGION}`,
  { stdio: "inherit" },
);
