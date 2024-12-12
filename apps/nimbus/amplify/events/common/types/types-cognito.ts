import { AttributeType } from '@aws-sdk/client-cognito-identity-provider';

/**
 * A set of user attributes defined in Cognito (or 2.0 API service).
 */
export interface UserProfile {
  email: string | undefined;
  uuid: string;
  familyName?: string | undefined;
  givenName?: string | undefined;
  fullName?: string | undefined;
  phoneNumber?: string | undefined;
}

export function mapUserAttributesToUserProfile(
  userAttributes: Record<string, string>
) {
  return {
    email: userAttributes.email,
    uuid: userAttributes['custom:uuid'],
    familyName: userAttributes.family_name,
    givenName: userAttributes.given_name,
    fullName: userAttributes.name,
    phoneNumber: userAttributes.phone_number
  };
}
