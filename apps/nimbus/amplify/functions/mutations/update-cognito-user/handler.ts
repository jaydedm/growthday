import { AppSyncIdentityCognito } from "aws-lambda/trigger/appsync-resolver";
import type { Schema } from "../../../data/resource";

import {
  CognitoIdentityProviderClient,
  AdminUpdateUserAttributesCommand,
  AdminUpdateUserAttributesCommandInput,
  AdminSetUserPasswordCommand,
  AdminSetUserPasswordCommandInput,
} from "@aws-sdk/client-cognito-identity-provider";

const client = new CognitoIdentityProviderClient();

export const handler: Schema["updateCognitoUser"]["functionHandler"] = async (
  event,
) => {
  const { name, phoneNumber, password } = event.arguments ?? {};
  const { username, claims } = (event.identity as AppSyncIdentityCognito) ?? {};
  const userPoolId = process.env["AMPLIFY_AUTH_USERPOOL_ID"];

  if (claims?.name !== name || claims?.phone_number !== phoneNumber) {
    try {
      console.log("Updating user name and phone number", {
        username,
        name,
        phoneNumber,
      });
      const params: AdminUpdateUserAttributesCommandInput = {
        Username: username,
        UserPoolId: userPoolId,
        UserAttributes: [
          {
            Name: "name",
            Value: name,
          },
          {
            Name: "phone_number",
            Value: phoneNumber,
          },
          {
            Name: "phone_number_verified",
            Value: "true",
          },
        ],
      };
      const command = new AdminUpdateUserAttributesCommand(params);
      await client.send(command);
    } catch (error) {
      console.error(error);
      return false;
    }
  } else {
    console.log(
      "Skipping name and phone number update since they are unchanged",
      {
        username,
        name,
        phoneNumber,
      },
    );
  }

  try {
    console.log("Updating user password", { username });
    const params: AdminSetUserPasswordCommandInput = {
      Username: username,
      UserPoolId: userPoolId,
      Password: password,
      Permanent: true,
    };
    const command = new AdminSetUserPasswordCommand(params);
    await client.send(command);
  } catch (error) {
    console.error(error);
    return false;
  }

  return true;
};
