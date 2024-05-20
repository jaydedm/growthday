import * as os from "node:os";

export function getCdkContext() {
  const cdkContextEnv = JSON.parse(process.env.CDK_CONTEXT_JSON ?? "{}");
  return {
    namespace: cdkContextEnv["amplify-backend-namespace"] || "nimbus",
    name: cdkContextEnv["amplify-backend-name"] || os.userInfo().username,
    type: cdkContextEnv["amplify-backend-type"] || "branch",
  };
}
