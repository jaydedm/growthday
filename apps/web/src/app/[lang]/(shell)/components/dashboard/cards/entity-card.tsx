'use client';

import { EntityType } from '@/__generated__/API';
import {
  getEntityQuery,
  getParentEntityQuery
} from '@/api/entities/get-entity';
import { EntityPlayback } from '@/app/[lang]/(shell)/learn/components/playback/entity-playback';
import { isMediaComplete } from '@/app/[lang]/(shell)/learn/utils/is-media-complete';
import { ReadMore } from '@/components/read-more';
import useStableCallback from '@/hooks/use-stable-callback';
import { useGraphqlClient } from '@/libs/amplify/client';
import { RenderHTML } from '@/libs/editor/html';
import { CardHeader } from '@mui/material';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { MediaEvent, MediaTimeUpdateEventDetail } from '@vidstack/react';
import { useCallback, useRef } from 'react';
import { DashboardLoading } from './card-loading';
import { DashboardEntityWrapper } from './entity-wrapper';
import { DashboardCardProps } from './types';
import { dashboardCardItemCompleted, sendBrazeDashboardTaskStartedEvent } from '../utils/send-braze-dashboard-events';
import { ProtectedMedia } from '@/components/player/components/protected-media';

// Media play time needed to be played by the user to mark the
// task as completed
const DEFAULT_COMPLETION_DURATION = 2 * 60; // 2 minutes (in seconds)

export function EntityCard({
  card,
  isComplete,
  onComplete
}: DashboardCardProps) {
  const graphqlClient = useGraphqlClient();
  const entityId = card.entityId ?? '';
  const onStableComplete = useStableCallback(onComplete);
  const lastMediaCompleteRef = useRef(isComplete);
  const queryClient = useQueryClient();

  const { data: entity, isLoading: isEntityLoading } = useQuery(
    getEntityQuery(graphqlClient, {
      id: entityId
    })
  );

  const { data: parentEntity, isLoading: isParentLoading } = useQuery(
    getParentEntityQuery(graphqlClient, {
      id: entity?.rootEntityId ?? ''
    })
  );

  const isLoading = isEntityLoading || isParentLoading;

  const checkForDashboardTaskStarted = useCallback((detail: MediaTimeUpdateEventDetail) => {
    if (detail.currentTime <= 0.05 && entity?.id && entity?.entityType) {
      const isCompleted = dashboardCardItemCompleted(queryClient, 'ENTITY', entity.id);
      if (!isCompleted) {
        sendBrazeDashboardTaskStartedEvent(queryClient, 'ENTITY', entity.entityType as EntityType, entity.id);
      }
    }
  }, [
    entity,
    queryClient,
  ]);

  const onTimeUpdate = useCallback(
    (
      detail: MediaTimeUpdateEventDetail,
      event: MediaEvent<MediaTimeUpdateEventDetail>
    ) => {
      if (!event.target.duration) return;

      let mediaComplete: boolean;

      checkForDashboardTaskStarted(detail);

      // Check if the media duration exceeds the default completion duration
      if (event.target.duration > DEFAULT_COMPLETION_DURATION) {
        mediaComplete = detail.currentTime > DEFAULT_COMPLETION_DURATION;
      } else {
        // For shorter media, calculate the completion based on the percentage played
        mediaComplete = isMediaComplete(
          (detail.currentTime / event.target.duration) * 100
        );
      }

      if (!lastMediaCompleteRef.current && mediaComplete) {
        lastMediaCompleteRef.current = mediaComplete;
        onStableComplete();
      }
    },
    [onStableComplete, checkForDashboardTaskStarted]
  );

  const deepLinkId = useCallback(() => {
    switch (entity?.entityType) {
      case EntityType.DAILYFIRE:
        return 'daily-fire';
      case EntityType.FEATURED_VIDEO:
        return 'featured-video';
      default:
        return undefined;
    }
  }, [entity?.entityType]);

  return (
    <>
      {isLoading ? (
        <DashboardLoading card={card} />
      ) : (
        entity && (
          <DashboardEntityWrapper entity={entity}>
            <Box id={deepLinkId()}>
              <ProtectedMedia entity={entity}>
                <EntityPlayback
                  entity={entity}
                  parentEntity={parentEntity}
                  onTimeUpdate={onTimeUpdate as any}
                />
              </ProtectedMedia>
              {entity.entityType !== EntityType.DAILYFIRE && (
                <CardHeader
                  title={
                    <Typography variant="h6" fontWeight={600}>
                      {entity.title}
                    </Typography>
                  }
                  subheader={
                    <ReadMore lines={2}>
                      <RenderHTML>{entity.description}</RenderHTML>
                    </ReadMore>
                  }
                />
              )}
            </Box>
          </DashboardEntityWrapper>
        )
      )}
    </>
  );
}
