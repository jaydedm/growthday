'use client';

import { Skeleton } from '@mui/material';
import { DashboardCardProps } from './types';
import {
  useGetEntity,
  useGetParentEntity
} from '@/api/entities/use-get-entity';
import { EntityPlayback } from '../../../learn/components/playback/entity-playback';
import { useGetRecentlyPlayed } from '../../../learn/api/recently-played/get';
import { useEffect } from 'react';
import { isMediaComplete } from '../../../learn/utils/is-media-complete';
import useStableCallback from '@/hooks/use-stable-callback';
import { DashboardEntityWrapper } from './entity-wrapper';

export function EntityCard({ card, onComplete }: DashboardCardProps) {
  const onStableComplete = useStableCallback(onComplete);
  const { data: entity, isLoading: isEntityLoading } = useGetEntity({
    slugId: card.entityId ?? ''
  });

  const { data: parentEntity, isLoading: isParentLoading } = useGetParentEntity(
    {
      slugId: entity?.rootSlugId ?? ''
    }
  );

  const isLoading = isEntityLoading || isParentLoading;

  const { recentPlayed } = useGetRecentlyPlayed({
    entityId: entity?.slugId ?? '',
    parentEntityId: entity?.rootSlugId ?? ''
  });

  useEffect(() => {
    if (recentPlayed) {
      const isComplete = isMediaComplete(recentPlayed.playbackPercentage);
      if (isComplete) {
        onStableComplete();
      }
    }
  }, [recentPlayed, onStableComplete]);

  return (
    <>
      {isLoading ? (
        <Skeleton sx={{ height: 160 }} animation="wave" variant="rectangular" />
      ) : (
        entity && (
          <DashboardEntityWrapper entity={entity} >
            <EntityPlayback entity={entity} parentEntity={parentEntity} />
          </DashboardEntityWrapper>
        )
      )}
    </>
  );
}
