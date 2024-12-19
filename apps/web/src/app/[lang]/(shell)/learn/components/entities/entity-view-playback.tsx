'use client'

import { useEffect, useMemo } from 'react';
import { useSearchParams } from 'next/navigation';
import { EntityItem, ParentEntityItem } from '@/api/entities/types';
import { EntityPlayback } from '../playback/entity-playback';
import { ProtectedMedia } from '@/components/player/components/protected-media';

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
    <ProtectedMedia entity={entity} parentEntity={parentEntity}>
      <EntityPlayback
        title={entity.title}
        subtitle={parentEntity?.title}
        entity={entity}
        parentEntity={parentEntity}
        autoPlay={autoPlay}
      />
    </ProtectedMedia>
  )
}
