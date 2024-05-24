import { InfiniteData, QueryKey } from '@tanstack/react-query';
import type { Schema } from '@/schema';

export type EntityItem = Schema['Entity']['type'];

export type EntityInfiniteData = InfiniteData<
  { entities: EntityItem[]; pageParam: number | undefined | null },
  QueryKey
>;
