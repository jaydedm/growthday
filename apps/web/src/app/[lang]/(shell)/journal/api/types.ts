import { OverridePathToArray } from '@/types';
import { InfiniteData, QueryKey } from '@tanstack/react-query';
import { SelectionSet } from 'aws-amplify/data';
import type { Schema } from '@/schema';

export const journalSelectionSet = [
  'id',
  'journalType',
  'datetime',
  'responses',
  'customPrompts',
  'images.*',
] as const;

export type JournalItem = OverridePathToArray<
  SelectionSet<Schema['Journal']['type'], typeof journalSelectionSet>,
  'images'
>;

export type JournalsInfiniteData = InfiniteData<
  { journals: JournalItem[]; pageParam: number | undefined | null },
  QueryKey
>;
