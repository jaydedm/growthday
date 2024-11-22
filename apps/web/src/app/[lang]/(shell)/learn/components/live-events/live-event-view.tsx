'use client';

import { useMemo } from 'react';
import { AssetType, EntityLiveState } from '@/__generated__/API';
import { EntityItem, ParentEntityItem } from '@/api/entities/types';
import { RenderHTML } from '@/libs/editor/html';
import { findEntityAssets } from '@/utils/find-entity';
import { getFileNameFromUrl } from '@/utils/get-file-name-from-url';
import { Trans } from '@lingui/macro';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { EntityPlayback } from '../playback/entity-playback';
import { LiveEventHeader } from './live-event-header';
import { useGetEntity } from '@/api/entities/use-get-entity';
import { useParams } from 'next/navigation';
import { useOnUpdateSocialProof } from '@/api/social-proof/use-on-update-social-proof';
import { SelectUserEntitlements } from '@/entitlements/devtools/select-user-entitlements';
import { authStore } from '@/stores/auth-store';
import { isUserDev } from '@/utils/acl';

export type EntityViewProps = {
  parentEntity?: ParentEntityItem;
  entity?: EntityItem;
};

export function LiveEventView({ parentEntity, entity }: EntityViewProps) {
  const params = useParams<{ slug: string }>();
  const { data: entityData } = useGetEntity({ id: params.slug });
  const user = authStore.useTracked.user();
  const isDev = isUserDev(user);

  useOnUpdateSocialProof(params.slug);

  const resources = useMemo(() => {
    if (entityData) {
      return findEntityAssets(entityData, AssetType.PDF_URL);
    } else {
      return [];
    }
  }, [entityData]);

  return (
    <>
      {entityData && <LiveEventHeader entity={entityData} />}

      <Card sx={{ overflow: 'visible' }}>
        {entityData && (
          <EntityPlayback
            title={entityData.title}
            subtitle={parentEntity?.title}
            entity={entityData || entity}
            parentEntity={parentEntity}
            viewerCount={entityData.socialProof?.viewerCount || undefined}
            showPoster={[
              EntityLiveState.UPCOMING,
              EntityLiveState.ENDED
            ].includes(entityData.liveState as EntityLiveState)}
            canShowEndedOverlay
          />
        )}
        <CardContent>
          <Stack direction={{ xs: 'column', lg: 'row' }}>
            <Box flex="1">
              <RenderHTML color="text.secondary">
                {entityData?.description}
              </RenderHTML>
            </Box>
            {resources.length > 0 && (
              <Stack
                direction="column"
                sx={{
                  flex: {
                    xs: '0 0 100%',
                    lg: '0 0 220px'
                  },
                  borderLeftColor: 'divider',
                  borderLeftStyle: 'solid',
                  pl: {
                    xs: 0,
                    lg: 2
                  },
                  borderLeftWidth: {
                    xs: 0,
                    lg: '1px'
                  }
                }}
              >
                <Typography fontWeight={600}>
                  <Trans id="learn.resourcesTitle">Resources</Trans>
                </Typography>
                {resources.map((resource) => {
                  const filename = getFileNameFromUrl(resource.locator);
                  return (
                    <Link
                      key={resource.id}
                      fontWeight={500}
                      variant="subtitle2"
                      href={resource.locator}
                      target="_blank"
                    >
                      {resource.title || filename}
                    </Link>
                  );
                })}
              </Stack>
            )}
          </Stack>
        </CardContent>
      </Card>
      {isDev && (
        <Card sx={{ mt: 3 }}>
          <CardContent>
            <Typography gutterBottom variant="h6" component="div">
              Dev Tools
            </Typography>
            <SelectUserEntitlements />
            <div id="chat-dev-tools"></div>
          </CardContent>
        </Card>
      )}
    </>
  );
}
