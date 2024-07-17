'use client';
import { lifescoresStore } from '@/stores/lifescore-store';
import { useSearchParams } from 'next/navigation';
import { LifescoreType } from '../constants/labels';

export function useLifescoreType() {
  const searchParams = useSearchParams();
  const initialLifescoreType =
    (searchParams.get('initialLifescoreType') as LifescoreType) ?? 'daily';
  const lifescoreType =
    lifescoresStore.use.lifescoreTypeHistoryFilter() ?? initialLifescoreType;

  return lifescoreType;
}
