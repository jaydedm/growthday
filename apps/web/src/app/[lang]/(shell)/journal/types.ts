import { InfiniteData, QueryKey } from '@tanstack/react-query';
import type { Schema } from '@/schema';

export type JournalItem = Schema['Journal']['type'];

export type ListJournalsPageParam = {
  from?: number;
  nextToken?: string;
};

export type JournalsInfiniteData = InfiniteData<
  { data: JournalItem[]; pageParam: ListJournalsPageParam | undefined },
  QueryKey
>;
