import type { Schema } from '@/schema';
import { OverridePathToArray } from '@/types';
import { SelectionSet } from 'aws-amplify/data';

export const listChallengeSelectionSet = [
  // challenge fields
  'slugId',
  'entityType',
  'title',
  'description',
  'order',
  'rootSlugId',
  'startTime',
  'images.*',
  'shareContent.*',

  // challenge day fields
  'children.entities.slugId'
] as const;

export type ListChallengeItem = OverridePathToArray<
  SelectionSet<Schema['Entity']['type'], typeof listChallengeSelectionSet>,
  'images'
>;

export type ChallengeProgress = Schema['ChallengeProgress']['type'];
