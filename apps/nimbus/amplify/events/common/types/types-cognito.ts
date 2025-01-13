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
  username?: string | undefined;
}
