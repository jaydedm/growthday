const { fromNodeProviderChain }  = require("@aws-sdk/credential-providers");
const { CognitoIdentityProviderClient, AddCustomAttributesCommand, UpdateUserPoolCommand, UpdateUserPoolClientCommand } = require("@aws-sdk/client-cognito-identity-provider");
const fs = require('fs');

// Function to read and parse a JSON file into a JavaScript object
const readFile = (path) => {
  const fileContent = fs.readFileSync(path, 'utf8');
  console.log(`Reading file from path: ${path}`);
  console.log(`File content (JSON stringified): ${JSON.stringify(JSON.parse(fileContent), null, 2)}`);
  return JSON.parse(fileContent);
};

// Reading and parsing configuration and metadata files
console.log("Starting to read configuration and metadata files.");
const parameters = readFile(0); // Reading command line argument JSON file
const localAwsInfo = readFile('./amplify/.config/local-aws-info.json'); // Reading local AWS configuration file
const amplifyMeta = readFile('./amplify/backend/amplify-meta.json'); // Reading Amplify metadata file
console.log("Finished reading configuration and metadata files.");

// Extracting necessary environment-specific information
console.log("Extracting environment-specific information.");
const envName = parameters.data.amplify.environment.envName; // Extracting the current active amplify environment name
console.log(`Current environment name: ${envName}`);
const awsProfile = localAwsInfo[envName].profileName || process.env.AWS_PROFILE; // Determining AWS profile from local config or environment variable
console.log(`Using AWS profile: ${awsProfile}`);
const awsRegion = amplifyMeta.providers.awscloudformation.Region || process.env.AWS_REGION || 'us-east-1'; // Determining AWS region
console.log(`Using AWS region: ${awsRegion}`);

// Setting up credentials using a provider chain with an optional profile override
console.log("Setting up credentials.");
const credentials = fromNodeProviderChain({ profile: awsProfile });

const client = new CognitoIdentityProviderClient({ region: awsRegion, credentials });

// Extracting the project name for the authentication resource and its configuration output
console.log("Extracting project name and configuration for authentication resource.");
const authProjectName = Object.keys(amplifyMeta.auth).find(key => amplifyMeta.auth[key].service === 'Cognito');
console.log(`Authentication project name: ${authProjectName}`);
const authConfigOutput = amplifyMeta.auth[authProjectName].output;

// Extracting the Cognito User Pool ID from the authentication configuration output
const cognitoUserPoolId = authConfigOutput.UserPoolId;
console.log(`Cognito User Pool ID: ${cognitoUserPoolId}`);

// Function to add custom attributes to the Cognito User Pool
async function addCustomAttributes() {
  console.log("Starting to add custom attributes to Cognito User Pool.");
  if (cognitoUserPoolId) {
    const command = new AddCustomAttributesCommand({
      UserPoolId: cognitoUserPoolId,
      CustomAttributes: [{
        Name: 'uuid', // Custom attribute name
        AttributeDataType: 'String',
        DeveloperOnlyAttribute: false,
        Mutable: false,
        Required: false
      }]
    });
    try {
      const response = await client.send(command);
      console.log('Custom Attributes Added:', response);
    } catch (error) {
      console.error('Error Adding Custom Attributes:', error);
    }
  } else {
    console.log("Cognito User Pool ID is not available.");
  }
}

// Reading the Cognito CLI inputs for the authentication resource to get existing Lambda triggers
console.log("Reading Cognito CLI inputs for authentication resource.");
const authCliInputs = readFile(`./amplify/backend/auth/${authProjectName}/cli-inputs.json`);
const existingCognitoLambdaTriggers = Object.keys(authCliInputs.cognitoConfig.triggers);
console.log(`Existing Cognito Lambda Triggers: ${existingCognitoLambdaTriggers}`);

const cognitoLambdaConfig = {};
// Populating the configuration object with Lambda trigger ARNs from the function configurations
console.log("Populating Lambda trigger ARNs.");
Object.keys(amplifyMeta.function).forEach(key => {
  const { output } = amplifyMeta.function[key];
  // Check if function is a user migration or matches existing triggers
  if (key.endsWith('UserMigration') || existingCognitoLambdaTriggers.some(trigger => key.endsWith(trigger))) {
    let triggerName = key.replace(authProjectName, ''); // Normalize trigger name
    triggerName = triggerName === 'PreSignup' ? 'PreSignUp' : triggerName; // Adjust for naming inconsistency created by amplify
    cognitoLambdaConfig[triggerName] = output.Arn; // Map the trigger name to its ARN
    console.log(`Mapped ${triggerName} to ARN: ${output.Arn}`);
  }
});

// Function to update the User Pool with Lambda Triggers
async function updateUserPool() {
  console.log("Starting to update User Pool with Lambda Triggers.");
  if (cognitoUserPoolId && Object.keys(cognitoLambdaConfig).length > 0) {
    const command = new UpdateUserPoolCommand({
      UserPoolId: cognitoUserPoolId,
      LambdaConfig: cognitoLambdaConfig, // Lambda configuration for triggers
      AutoVerifiedAttributes: ['email'] // Needed for this command to run, otherwise it fails
    });
    try {
      const response = await client.send(command);
      console.log('User Pool Updated:', response);
    } catch (error) {
      console.error('Error Updating User Pool:', error);
    }
  } else {
    console.log("Cognito User Pool ID is not available or no Lambda Triggers are configured.");
  }
}

// Extracting client IDs from the authentication configuration output
console.log("Extracting client IDs from authentication configuration.");
const cognitoClientIds = [authConfigOutput.AppClientIDWeb, authConfigOutput.AppClientID];
console.log(`Cognito Client IDs: ${cognitoClientIds}`);

// Function to update User Pool Clients with Explicit Authentication Flows
async function updateUserPoolClients() {
  console.log("Starting to update User Pool Clients with Explicit Authentication Flows.");
  // Iterate over each client ID to update its settings
  for (const clientId of cognitoClientIds) {
    console.log(`Updating settings for client ID: ${clientId}`);
    const command = new UpdateUserPoolClientCommand({
      UserPoolId: cognitoUserPoolId,
      ClientId: clientId,
      ExplicitAuthFlows: [
        'ALLOW_CUSTOM_AUTH',
        'ALLOW_USER_PASSWORD_AUTH', // Required for user migration lambda
        'ALLOW_USER_SRP_AUTH',
        'ALLOW_REFRESH_TOKEN_AUTH'
      ]
    });
    try {
      const response = await client.send(command);
      console.log(`User Pool Client ${clientId} Updated:`, response);
    } catch (error) {
      console.error(`Error Updating User Pool Client ${clientId}:`, error);
    }
  }
}

// Main function to execute all operations in sequence
async function execute() {
  console.log("Starting main execution.");
  await addCustomAttributes(); // Add custom attributes to the User Pool
  await updateUserPool(); // Update the User Pool with Lambda triggers
  await updateUserPoolClients(); // Update User Pool Clients with explicit authentication flows
  console.log("Finished all operations.");
}

execute(); // Invoke the main function
