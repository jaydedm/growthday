/* Amplify Params - DO NOT EDIT
	AUTH_NIMBUS62BD805062BD8050_USERPOOLID
	ENV
	REGION
Amplify Params - DO NOT EDIT */

const AWS = require("aws-sdk");

const USERPOOL_ID = process.env.AUTH_NIMBUS62BD805062BD8050_USERPOOLID;
const AWS_REGION = process.env.REGION || "us-east-1";

const cognito = new AWS.CognitoIdentityServiceProvider({ region: AWS_REGION });

/**
 * @type {import('@types/aws-lambda').AppSyncResolverHandler}
 */
exports.handler = async (event) => {
  console.log(`EVENT: ${JSON.stringify(event)}`);

  const { name, phone_number, password } = event.arguments.input ?? {};
  const { username, claims } = event.identity ?? {};

  if (claims?.name !== name || claims?.phone_number !== phone_number) {
    try {
      console.log("Updating user name and phone number", {
        username,
        name,
        phone_number,
      });
      await cognito
        .adminUpdateUserAttributes({
          Username: username,
          UserPoolId: USERPOOL_ID,
          UserAttributes: [
            {
              Name: "name",
              Value: name,
            },
            {
              Name: "phone_number",
              Value: phone_number,
            },
          ],
        })
        .promise();
    } catch (error) {
      console.error(error);
      throw new Error("Failed to update user details");
    }
  } else {
    console.log(
      "Skipping name and phone number update since they are unchanged",
      {
        username,
        name,
        phone_number,
      },
    );
  }

  try {
    console.log("Updating user password", { username });
    await cognito
      .adminSetUserPassword({
        Username: username,
        UserPoolId: USERPOOL_ID,
        Password: password,
        Permanent: true,
      })
      .promise();
  } catch (error) {
    console.error(error);
    throw new Error("Failed to update user password");
  }

  return "done";
};
