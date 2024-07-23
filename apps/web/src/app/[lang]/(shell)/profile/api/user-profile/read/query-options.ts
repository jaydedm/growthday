import { SelectionSet } from 'aws-amplify/api';
import { UserProfile } from '@/__generated__/API';

export const userProfileSelectionSet = [
  'bio',
  'createdAt',
  'displayName',
  'profileImage.*',
  'cover.*',
  'publicProfileId',
  'socialMediaLinks.*'
] as const;

export type UserProfileSelectionSetResponse = SelectionSet<
  UserProfile,
  typeof userProfileSelectionSet
>;

export type UserProfileQueryInput = Partial<
  Pick<UserProfile, 'publicProfileId' | 'owner'>
>;

export const UserProfileQueryKey = (input: UserProfileQueryInput) => [
  'user-profile',
  input
];
