import type { Schema } from '@/schema';
import { InfiniteData, QueryKey } from '@tanstack/react-query';

export type NoteItem = Schema['Note']['type'];

export type NotesInfiniteData = InfiniteData<
  { notes: NoteItem[]; pageParam: number | undefined | null },
  QueryKey
>;
