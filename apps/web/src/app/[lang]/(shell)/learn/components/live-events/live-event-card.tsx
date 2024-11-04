'use client'
import dayjs from 'dayjs';
import { EntityItem, SearchEntityItem } from '@/api/entities/types';
import { useLingui } from '@lingui/react';
import Box from '@mui/material/Box';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';
import { EntityCard } from '../entities/entity-card';
import { useGetSocialProof } from '@/api/social-proof/read';
import { SocialShareButton } from '@/components/social-share/social-share-button';
import { generateEntityMetadata } from '@/utils/generate-entity-metadata';
import { RSVPButton } from './rsvp-button';

type LiveEventCardProps = {
  entity: SearchEntityItem;
}

export function LiveEventCard({ entity }: LiveEventCardProps) {
  const { data: socialProof } = useGetSocialProof(entity.id as string);
  const { i18n } = useLingui();
  const { title, description } = generateEntityMetadata(entity as EntityItem);

  return (
    <>
      <EntityCard entity={entity} />
      <Paper
        sx={{
          pt: 3,
          p: 2,
          containerType: 'inline-size',
          '@container (max-width: 439px)': {
            '.small-social-proof-buttons': {
              display: 'flex'
            },
            '.large-social-proof-buttons': {
              display: 'none'
            },
          },
          '@container (min-width: 440px)': {
            '.small-social-proof-buttons': {
              display: 'none'
            },
            '.large-social-proof-buttons': {
              display: 'flex'
            },
          },
        }}
      >
        <Box display="flex" flexDirection="row" justifyContent="space-between" alignContent="center">
          <Box sx={{ height: '50px' }}>
            <Typography fontWeight="500" fontSize="12px" lineHeight="18px">
              {dayjs.tz(entity.startTime).format('dddd, MMMM Do, h:mma')}
            </Typography>
            <Typography fontSize="12px" lineHeight="16px">
              {socialProof?.rsvpCount || 0} {i18n.t({ id: 'common.attending', message: 'attending' })} &bull; {socialProof?.sharesCount || 0} {i18n.t({ id: 'common.shares', message: 'shares' })}
            </Typography>
          </Box>

          <Box className="large-social-proof-buttons">
            <RSVPButton
              entity={entity as EntityItem}
              sx={{ mr: 1 }}
              variant="outlined"
            />
            <SocialShareButton
              entityId={entity.id as string}
              title={title}
              description={description}
              pathname={`/learn/events/${entity.id}`}
            />
          </Box>

        </Box>

        <Box className="small-social-proof-buttons" flexDirection="row" justifyContent="space-between">
          <RSVPButton
            entity={entity as EntityItem}
            sx={{ mr: 1 }}
            variant="outlined"
          />
          <SocialShareButton
            entityId={entity.id as string}
            title={title}
            description={description}
            pathname={`/learn/events/${entity.id}`}
          />
        </Box>

      </Paper>
    </>
  )
}
