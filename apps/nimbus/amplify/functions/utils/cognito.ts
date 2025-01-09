import {
  AdminCreateUserCommand,
  AdminDeleteUserCommand,
  AdminDeleteUserCommandOutput,
  AdminGetUserCommand,
  AdminLinkProviderForUserCommand,
  AdminSetUserPasswordCommand,
  AdminUpdateUserAttributesCommand,
  AttributeType,
  CognitoIdentityProviderClient,
  ListUsersCommand,
  UserType
} from '@aws-sdk/client-cognito-identity-provider';
import { generatePassword } from './generate-password';

const cognitoIdentityProviderClient = new CognitoIdentityProviderClient();

export async function setUserPassword({
  userPoolId,
  username,
  password
}: {
  userPoolId: string;
  username?: string;
  password?: string;
}) {
  const adminChangePasswordCommand = new AdminSetUserPasswordCommand({
    UserPoolId: userPoolId,
    Username: username,
    Password: password,
    Permanent: true
  });

  return await cognitoIdentityProviderClient.send(adminChangePasswordCommand);
}

export async function createUser(
  {
    userPoolId,
    email,
    createdAt
  }: {
    userPoolId: string;
    email: string;
    createdAt?: string;
  },
  attributes: Record<string, string> = {}
) {
  const userAttributes: AttributeType[] = Object.keys(attributes)
    .map((key) => {
      return {
        Name: key,
        Value: attributes[key]
      };
    })
    .filter((attribute) => attribute.Value);

  const adminCreateUserCommand = new AdminCreateUserCommand({
    UserPoolId: userPoolId,
    MessageAction: 'SUPPRESS', // don't send email to the user
    Username: email,
    UserAttributes: userAttributes
  });

  const { User } = await cognitoIdentityProviderClient.send(
    adminCreateUserCommand
  );

  if (User) {
    // Force set the password so the user is confirmed, even if it's a fake password.
    await setUserPassword({
      userPoolId,
      username: User.Username,
      password: generatePassword()
    });
  }

  return User;
}

export async function linkSocialAccount({
  userPoolId,
  cognitoUsername,
  providerName,
  providerUserId
}: {
  userPoolId: string;
  cognitoUsername?: string;
  providerName: string;
  providerUserId: string;
}) {
  const linkProviderForUserCommand = new AdminLinkProviderForUserCommand({
    UserPoolId: userPoolId,
    DestinationUser: {
      ProviderName: 'Cognito', // Cognito is the default provider
      ProviderAttributeValue: cognitoUsername // this is the username of the user
    },
    SourceUser: {
      ProviderName: providerName, // Google or Facebook (first letter capitalized)
      ProviderAttributeName: 'Cognito_Subject', // Cognito_Subject is the default attribute name
      ProviderAttributeValue: providerUserId // this is the value of the provider
    }
  });

  return await cognitoIdentityProviderClient.send(linkProviderForUserCommand);
}

export async function findUserByEmail({
  userPoolId,
  email
}: {
  email: string;
  userPoolId: string;
  attributes?: string[];
}): Promise<UserType | undefined> {
  const listUsersCommand = new ListUsersCommand({
    UserPoolId: userPoolId,
    Filter: `email = "${email}"`,
    Limit: 1
  });

  const { Users } = await cognitoIdentityProviderClient.send(listUsersCommand);

  return Users?.[0];
}

export async function findUserById({
  userPoolId,
  userId
}: {
  userId: string;
  userPoolId: string;
  attributes?: string[];
}): Promise<UserType | undefined> {
  const listUsersCommand = new ListUsersCommand({
    UserPoolId: userPoolId,
    Filter: `sub = "${userId}"`,
    Limit: 1
  });

  const { Users } = await cognitoIdentityProviderClient.send(listUsersCommand);

  return Users?.[0];
}

export async function updateUserAttributes(
  { userPoolId, username }: { userPoolId: string; username?: string },
  attributes: Record<string, string> = {}
) {
  const userAttributes: AttributeType[] = Object.keys(attributes)
    .map((key) => {
      return {
        Name: key,
        Value: attributes[key]
      };
    })
    .filter((attribute) => attribute.Value);

  const adminUpdateUserAttributesCommand = new AdminUpdateUserAttributesCommand(
    {
      UserPoolId: userPoolId,
      Username: username,
      UserAttributes: userAttributes
    }
  );

  return await cognitoIdentityProviderClient.send(
    adminUpdateUserAttributesCommand
  );
}

export async function getUserAttributes({
  userPoolId,
  username
}: {
  userPoolId: string;
  username?: string;
}) {
  const adminGetUserCommand = new AdminGetUserCommand({
    UserPoolId: userPoolId,
    Username: username
  });

  const user = await cognitoIdentityProviderClient.send(adminGetUserCommand);

  return getUserAttributesObject(user.UserAttributes);
}

export function getUserAttributesObject(
  attributes: AttributeType[] | undefined
) {
  return (
    attributes
      ?.filter((attribute) => attribute.Name && attribute.Value)
      .reduce<Record<string, string>>((previousValue, currentValue) => {
        return {
          ...previousValue,
          [currentValue.Name!]: currentValue.Value!
        };
      }, {}) ?? {}
  );
}

export function deleteUser({
  userPoolId,
  username
}: {
  userPoolId: string;
  username?: string;
}): Promise<AdminDeleteUserCommandOutput> {
  return cognitoIdentityProviderClient.send(
    new AdminDeleteUserCommand({
      UserPoolId: userPoolId,
      Username: username
    })
  );
}
