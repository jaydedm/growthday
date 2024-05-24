import { InfiniteData, QueryKey } from '@tanstack/react-query';
// import { SelectionSet } from 'aws-amplify/data';
import type { Schema } from '@/schema';

// TODO: selection set
// export const journalSelectionSet = [
//   'id',
//   'type',
//   'datetime',
//   'responses',
//   'customPrompts',
//   'images.s3Key',
// ] as const;

// export type JournalItem = SelectionSet<
//   Schema['Journal']['type'],
//   typeof journalSelectionSet
// >;

export type JournalItem = Schema['Journal']['type'];

export type JournalsInfiniteData = InfiniteData<
  { journals: JournalItem[]; pageParam: number | undefined | null },
  QueryKey
>;
