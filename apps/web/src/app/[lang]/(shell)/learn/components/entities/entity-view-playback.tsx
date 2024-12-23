'use client'

import { useMemo } from 'react';
import { useSearchParams } from 'next/navigation';
import { EntityItem, ParentEntityItem } from '@/api/entities/types';
import { EntityPlayback } from '../playback/entity-playback';

export type EntityViewPlaybackProps = {
  parentEntity?: ParentEntityItem;
  entity: EntityItem;
};

export function EntityViewPlayback({ entity, parentEntity }: EntityViewPlaybackProps) {
  const searchParams = useSearchParams();

  const autoPlay = useMemo(() => {
    return searchParams.get('autoplay') === 'true';
  }, [searchParams])

  return (
    <EntityPlayback
      title={entity.title}
      subtitle={parentEntity?.title}
      entity={entity}
      parentEntity={parentEntity}
      autoPlay={autoPlay}
    />
  )
}
