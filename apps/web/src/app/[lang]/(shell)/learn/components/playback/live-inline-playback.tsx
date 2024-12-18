'use client';

import { Asset, AssetType } from '@/__generated__/API';
import { SearchEntityItem } from '@/api/entities/types';
import { useGetSocialProof } from '@/api/social-proof/read';
import { useGraphqlClient } from '@/libs/amplify/client';
import { findAssetTypes } from '@/utils/find-entity';
import { Trans } from '@lingui/macro';
import { PersonOutline, PlayArrow } from '@mui/icons-material';
import {
  Box,
  Button,
  Chip,
  Collapse,
  Container,
  Stack,
  Typography
} from '@mui/material';
import { QueryKey, useQuery } from '@tanstack/react-query';
import { MediaPlayer, MediaProvider } from '@vidstack/react';
import { useRouter } from '@/hooks/use-router';
import { AspectRatio } from '@/components/aspect-ratio';

interface LiveInlinePlaybackProps {
  videoHeight?: number;
}

/**
 * Formats a number into a compact string representation (e.g., 12.3K).
 *
 * @param {number} num - The number to format.
 * @returns {string} The formatted number.
 */
function formatNumber(num: number) {
  return Intl.NumberFormat('en-US', {
    notation: 'compact',
    maximumFractionDigits: 1
  }).format(num);
}

export default function LiveInlinePlayback({
  videoHeight = 400
}: LiveInlinePlaybackProps) {
  const graphqlClient = useGraphqlClient();
  const router = useRouter();

  // Fetch the main entity data (live video)
  const { data: entity, error: entityError } = useQuery({
    queryKey: ['LiveVideoBrowse'] as QueryKey,
    queryFn: async () => {
      const { data, errors } = await graphqlClient.queries.browseEntities({
        entityType: 'EVENT',
        liveState: 'LIVE',
        pageSize: 1,
        sortField: 'startTime',
        sortDirection: 'DESC'
      });

      if (errors?.length) {
        return null;
      }

      if (data?.hits?.length === 1) {
        return data.hits[0]?._source as SearchEntityItem;
      } else {
        return null;
      }
    }
  });

  // Fetch playback assets for the entity (these are not avaialble in browse calls)
  const { data: playbackAsset, error: relatedError } = useQuery({
    queryKey: ['playbackAssets', entity?.id] as QueryKey,
    queryFn: async () => {
      if (!entity?.id) return null;

      const assets = await graphqlClient.models.Asset.listAssetByEntityId({
        entityId: entity.id
      });

      // In Live Events we only expect to every have a URL, so we drop all other assets.
      const orderedAssets = findAssetTypes(
        assets?.data as unknown as Asset[],
        AssetType.VIDEO_URL
      );

      return orderedAssets.length > 0 ? orderedAssets[0] : null;
    },
    enabled: !!entity?.id
  });

  const { data: socialProof } = useGetSocialProof(entity?.id ?? '');

  if (entityError || relatedError) {
    console.error(entityError || relatedError);
  }

  const playbackUrl = playbackAsset?.locator || null;
  const viewerCount = socialProof?.viewerCount || 0;
  let showVideo = !!playbackUrl;
  const title = entity?.title || '';
  const isLive = entity?.liveState === 'LIVE';
  const entityId = entity?.id;

  const handleJoinEvent = () => {
    if (entityId) {
      analytics.track('Click', {
        element_id: 'live-join-event',
        parent_id: 'live-inline-playback',
        type: 'BUTTON',
        content: {
          entityId: entityId
        }
      });

      router.push(`/learn/events/${entityId}`);
    } else {
      console.error('Slug ID is missing. Unable to navigate.');
    }
  };

  return (
    <Collapse in={showVideo} timeout={1000}>
      <Box
        sx={{
          position: 'relative',
          width: '100%',
          height: `${videoHeight}px`,
          bgcolor: 'black',
          p: 2,
          display: 'flex',
          justifyContent: 'center',
          '[data-media-player]': {
            height: '100%',
            width: 'auto'
          },
          overflowX: 'hidden'
        }}
      >
        {/* Overlay */}
        <Container
          sx={{
            position: 'absolute',
            bottom: '20px',
            left: '20px',
            right: 0,
            zIndex: 2
          }}
        >
          <Stack direction="row">
            {isLive && (
              <Chip
                label={<Trans id="learn.live">Live</Trans>}
                sx={{
                  borderRadius: '4px',
                  color: 'white',
                  bgcolor: '#E0121F'
                }}
              />
            )}
            <Typography variant="h5" sx={{ mt: 2 }} color="white">
              {title}
            </Typography>
          </Stack>

          {/* Event Details */}
          <Stack
            direction="row"
            spacing={2}
            sx={{ mt: 2, alignItems: 'center' }}
          >
            <Button
              variant="contained"
              color="primary"
              startIcon={<PlayArrow />}
              onClick={handleJoinEvent}
              sx={{
                width: 'fit-content',
                fontWeight: 600,
                backgroundColor: 'white',
                color: 'primary.light',
                '&:hover': {
                  backgroundColor: 'grey[800]',
                  color: 'white'
                }
              }}
            >
              <Trans id="learn.join-event">Join Event</Trans>
            </Button>

            {/* Render viewer count only if it's greater than 0 */}
            {viewerCount > 0 && (
              <Chip
                color="primary"
                icon={<PersonOutline />}
                label={formatNumber(viewerCount)}
                sx={{
                  borderRadius: '4px',
                  color: 'white',
                  bgcolor: 'rgba(255,255,255,0.12)'
                }}
              />
            )}
          </Stack>
        </Container>

        {/* Muted auto Video Player */}
        <AspectRatio
          sx={{ maxWidth: 600, margin: 'auto', width: '100%' }}
          ratio={[16, 9]}
        >
          <MediaPlayer src={playbackUrl || ''} muted={true} autoPlay={true}>
            <MediaProvider />
          </MediaPlayer>
        </AspectRatio>
      </Box>
    </Collapse>
  );
}
