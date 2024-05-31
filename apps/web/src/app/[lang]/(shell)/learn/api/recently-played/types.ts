import type { Schema } from '@/schema';
import { OverridePathToArray } from '@/types';
import { SelectionSet } from 'aws-amplify/data';

export const recentlyPlayedSelectionSet = [
  'id',
  'lastPlayedAt',
  'playbackPercentage',
  'children.*',
  'entityType',
  'entityId',
] as const;

export type RecentlyPlayedItem = OverridePathToArray<
  SelectionSet<
    Schema['RecentlyPlayed']['type'],
    typeof recentlyPlayedSelectionSet
  >,
  'children'
>;

export const listRecentlyPlayedSelectionSet = [
  'id',
  'playbackPercentage',
  'entityId',
] as const;

export type ListRecentlyPlayedItem = SelectionSet<
  Schema['RecentlyPlayed']['type'],
  typeof listRecentlyPlayedSelectionSet
>;
