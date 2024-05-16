const { fromNodeProviderChain } = require("@aws-sdk/credential-providers");
const {
  CognitoIdentityProviderClient,
  AddCustomAttributesCommand,
  UpdateUserPoolCommand,
  UpdateUserPoolClientCommand,
} = require("@aws-sdk/client-cognito-identity-provider");
const fs = require("fs");

const readFile = (path) => {
  const fileContent = fs.readFileSync(path, "utf8");
  return JSON.parse(fileContent);
};

const parameters = readFile(0);
const localAwsInfo = readFile("./amplify/.config/local-aws-info.json");
const amplifyMeta = readFile("./amplify/backend/amplify-meta.json");

const envName = parameters?.data?.amplify?.environment?.envName;
console.log(`Current environment name: ${envName}`);
const awsProfile =
  localAwsInfo?.[envName]?.profileName || process.env.AWS_PROFILE;
console.log(`Using AWS profile: ${awsProfile}`);
const awsRegion =
  amplifyMeta?.providers?.awscloudformation?.Region ||
  process.env.AWS_REGION ||
  "us-east-1";
console.log(`Using AWS region: ${awsRegion}`);

const credentials = fromNodeProviderChain({ profile: awsProfile });

const client = new CognitoIdentityProviderClient({
  region: awsRegion,
  credentials,
});

const authProjectName = Object.keys(amplifyMeta?.auth || {}).find(
  (key) => amplifyMeta.auth[key].service === "Cognito",
);
console.log(`Authentication project name: ${authProjectName}`);
const authConfigOutput = amplifyMeta.auth[authProjectName]?.output;
const cognitoUserPoolId = authConfigOutput?.UserPoolId;
console.log(`Cognito User Pool ID: ${cognitoUserPoolId}`);

const authCliInputs = readFile(
  `./amplify/backend/auth/${authProjectName}/cli-inputs.json`,
);
const existingCognitoLambdaTriggers = Object.keys(
  authCliInputs?.cognitoConfig?.triggers || {},
);
console.log(
  `Existing Cognito Lambda Triggers: ${existingCognitoLambdaTriggers}`,
);

const executeCognitoCommand = async (Command, input) => {
  console.log(`Starting ${Command.name}: `, JSON.stringify(input, null, 2));
  try {
    const response = await client.send(new Command(input));
    console.log(`successful:`, response);
  } catch (error) {
    console.log(`failed:`, error.message);
  }
};

const buildLambdaConfig = () => {
  const config = {};
  Object.keys(amplifyMeta.function || {}).forEach((key) => {
    const { output } = amplifyMeta.function[key];
    if (output) {
      if (
        key.endsWith("UserMigration") ||
        existingCognitoLambdaTriggers.some((trigger) => key.endsWith(trigger))
      ) {
        let triggerName = key.replace(authProjectName, "");
        triggerName = triggerName === "PreSignup" ? "PreSignUp" : triggerName;
        config[triggerName] = output.Arn;
      }
    } else {
      console.log(`No lambda arn found for ${key}`);
    }
  });
  return config;
};

const main = async () => {
  if (!parameters || !localAwsInfo || !amplifyMeta) {
    console.log("Failed to load necessary configuration files.");
    return;
  }

  const customAttributes = [
    {
      Name: "uuid",
      Mutable: false,
    },
    {
      Name: "profile_complete",
      AttributeDataType: "Number",
    },
  ];

  for (const customAttribute of customAttributes) {
    await executeCognitoCommand(AddCustomAttributesCommand, {
      UserPoolId: cognitoUserPoolId,
      CustomAttributes: [
        {
          AttributeDataType: "String",
          DeveloperOnlyAttribute: false,
          Mutable: true,
          Required: false,
          ...customAttribute,
        },
      ],
    });
  }

  await executeCognitoCommand(UpdateUserPoolCommand, {
    UserPoolId: cognitoUserPoolId,
    LambdaConfig: buildLambdaConfig(),
    AutoVerifiedAttributes: ["email"],
  });

  const cognitoClientIds = [
    authConfigOutput.AppClientIDWeb,
    authConfigOutput.AppClientID,
  ];
  console.log(`Cognito Client IDs: ${cognitoClientIds}`);

  for (const clientId of cognitoClientIds) {
    await executeCognitoCommand(UpdateUserPoolClientCommand, {
      UserPoolId: cognitoUserPoolId,
      ClientId: clientId,
      ExplicitAuthFlows: [
        "ALLOW_CUSTOM_AUTH",
        "ALLOW_USER_PASSWORD_AUTH",
        "ALLOW_USER_SRP_AUTH",
        "ALLOW_REFRESH_TOKEN_AUTH",
      ],
    });
  }

  console.log("Finished all operations.");
};

try {
  main();
} catch (error) {
  console.log("Post push failed with error: ", error.message);
}
