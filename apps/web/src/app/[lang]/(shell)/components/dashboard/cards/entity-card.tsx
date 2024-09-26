'use client';

import { EntityType } from '@/__generated__/API';
import { ReadMore } from '@/components/read-more';
import { RenderHTML } from '@/libs/editor/html';
import { CardHeader, Skeleton } from '@mui/material';
import Typography from '@mui/material/Typography';
import { useQuery } from '@tanstack/react-query';
import { useGraphqlClient } from '@/libs/amplify/client';
import { DashboardCardProps } from './types';
import {
  getEntityQuery,
  getParentEntityQuery
} from '@/api/entities/get-entity';
import { EntityPlayback } from '../../../learn/components/playback/entity-playback';
import { useGetRecentlyPlayed } from '../../../learn/api/recently-played/get';
import { useEffect } from 'react';
import { isMediaComplete } from '../../../learn/utils/is-media-complete';
import useStableCallback from '@/hooks/use-stable-callback';
import { DashboardEntityWrapper } from './entity-wrapper';

export function EntityCard({ card, onComplete }: DashboardCardProps) {
  const onStableComplete = useStableCallback(onComplete);
  const graphqlClient = useGraphqlClient();
  const { data: entity, isLoading: isEntityLoading } = useQuery(
    getEntityQuery(graphqlClient, {
      slugId: card.entityId ?? ''
    })
  );

  const { data: parentEntity, isLoading: isParentLoading } = useQuery(
    getParentEntityQuery(graphqlClient, {
      slugId: entity?.rootSlugId ?? ''
    })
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
        <Skeleton
          sx={{ height: 160, opacity: 0.5 }}
          animation="wave"
          variant="rounded"
        />
      ) : (
        entity && (
          <DashboardEntityWrapper entity={entity}>
            <EntityPlayback entity={entity} parentEntity={parentEntity} />
            {entity.entityType !== EntityType.DAILYFIRE && (
              <CardHeader
                title={
                  <Typography variant="h6" fontWeight={600}>
                    {entity.title}
                  </Typography>
                }
                subheader={
                  <ReadMore>
                    <RenderHTML>{entity.description}</RenderHTML>
                  </ReadMore>
                }
              />
            )}
          </DashboardEntityWrapper>
        )
      )}
    </>
  );
}
