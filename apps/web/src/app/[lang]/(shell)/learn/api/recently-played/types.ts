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
  'images.*',
] as const;

export type RecentlyPlayedItem = OverridePathToArray<
  SelectionSet<
    Schema['RecentlyPlayed']['type'],
    typeof recentlyPlayedSelectionSet
  >,
  'children' | 'images'
>;

export const listRecentlyPlayedSelectionSet = [
  'id',
  'playbackPercentage',
  'entityId',
  'entityType',
  'images.*',
] as const;

export type ListRecentlyPlayedItem = OverridePathToArray<
  SelectionSet<
    Schema['RecentlyPlayed']['type'],
    typeof listRecentlyPlayedSelectionSet
  >,
  'images'
>;
