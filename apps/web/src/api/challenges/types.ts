import type { Schema } from '@/schema';
import { OverridePathToArray } from '@/types';
import { SelectionSet } from 'aws-amplify/data';

export const listChallengeSelectionSet = [
  // challenge fields
  'id',
  'entityType',
  'title',
  'description',
  'order',
  'rootEntityId',
  'startTime',
  'images.*',
  'shareContent.*',
  'duration',

  // challenge day fields
  'children.entities.id'
] as const;

export type ListChallengeItem = OverridePathToArray<
  SelectionSet<Schema['Entity']['type'], typeof listChallengeSelectionSet>,
  'images'
>;

export type ChallengeProgress = Schema['ChallengeProgress']['type'];
