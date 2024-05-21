import { InfiniteData, QueryKey } from '@tanstack/react-query';
import { SelectionSet } from 'aws-amplify/data';
import type { Schema } from '@/schema';

export const journalSelectionSet = [
  'id',
  'journalType',
  'datetime',
  'responses',
  'customPrompts',
  'images.s3Key',
] as const;

export type JournalItem = SelectionSet<
  Schema['Journal']['type'],
  typeof journalSelectionSet
>;

export type JournalsInfiniteData = InfiniteData<
  { journals: JournalItem[]; nextToken: string | undefined | null },
  QueryKey
>;
