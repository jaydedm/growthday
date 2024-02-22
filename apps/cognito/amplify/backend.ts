import { defineBackend } from "@aws-amplify/backend";
import { aws_cognito as cognito } from "aws-cdk-lib";
import { auth } from "./auth/resource";

const backend = defineBackend({
  auth
});

const { cfnUserPool, cfnUserPoolClient } = backend.auth.resources.cfnResources;

cfnUserPool.addPropertyOverride("Schema", [
  {
    Name: "uuid",
    AttributeDataType: "String",
    Mutable: false
  }
]);

// Make the Admin group for super-users
const adminGroup = new cognito.CfnUserPoolGroup(
  backend.auth,
  "AuthAdminGroup",
  {
    userPoolId: cfnUserPool.attrUserPoolId,

    // the properties below are optional
    description: "Administrative Group",
    groupName: "admin"
  }
);

// Make the Content group for content managers.
const contentGroup = new cognito.CfnUserPoolGroup(
  backend.auth,
  "AuthContentGroup",
  {
    userPoolId: cfnUserPool.attrUserPoolId,

    // the properties below are optional
    description: "Group for Content Managers",
    groupName: "content"
  }
);

cfnUserPoolClient.explicitAuthFlows = [
  "ALLOW_CUSTOM_AUTH",
  "ALLOW_REFRESH_TOKEN_AUTH",
  "ALLOW_USER_SRP_AUTH",
  "ALLOW_USER_PASSWORD_AUTH"
];
