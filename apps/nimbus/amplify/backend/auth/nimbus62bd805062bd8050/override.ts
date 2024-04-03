import {
  AmplifyAuthCognitoStackTemplate,
  AmplifyProjectInfo,
} from "@aws-amplify/cli-extensibility-helper";

export function override(
  resources: AmplifyAuthCognitoStackTemplate,
  amplifyProjectInfo: AmplifyProjectInfo,
) {
  if (resources.userPool?.policies) {
    resources.userPool.policies = {
      // Set the user pool policies
      passwordPolicy: {
        ...resources.userPool.policies["passwordPolicy"], // Carry over existing settings
        minimumLength: 8,
        requireNumbers: true,
        requireSymbols: true,
        requireUppercase: true,
        requireLowercase: true,
      },
    };
  }
}
