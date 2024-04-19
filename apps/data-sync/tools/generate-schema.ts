import { execSync } from "node:child_process";
import { NIMBUS_APPSYNC_API_ID, AWS_REGION } from "./aws-env";

execSync(
  `aws appsync get-introspection-schema --api-id ${NIMBUS_APPSYNC_API_ID} --region ${AWS_REGION} --format SDL schema.graphql`,
  { stdio: "inherit" },
);
