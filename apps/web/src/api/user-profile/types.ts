import type { Schema } from '@/schema';
import { SelectionSet } from 'aws-amplify/data';

export const userProfileSelectionSet = [
  'owner',
  'bio',
  'createdAt',
  'displayName',
  'totalCoinsCount',
  'profileImage.*',
  'cover.*',
  'publicProfileId',
  'socialMediaLinks.*'
] as const;

export type UserProfile = SelectionSet<
  Schema['UserProfile']['type'],
  typeof userProfileSelectionSet
>;
