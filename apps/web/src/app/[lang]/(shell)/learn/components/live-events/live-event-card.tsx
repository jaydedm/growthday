'use client';

import { EntityItem, SearchEntityItem } from '@/api/entities/types';
import { useGetSocialProof } from '@/api/social-proof/read';
import { Nullable } from '@/types';
import { useLingui } from '@lingui/react';
import { SxProps } from '@mui/material';
import Box from '@mui/material/Box';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';
import dayjs from 'dayjs';
import timezone from 'dayjs/plugin/timezone';
import utc from 'dayjs/plugin/utc';
import { EntityCard } from '../entities/entity-card';
import { RSVPButton } from './rsvp-button';

dayjs.extend(utc);
dayjs.extend(timezone);

type LiveEventCardProps = {
  entity: SearchEntityItem;
};

const formatDate = (startTime?: Nullable<string>) =>
  dayjs.utc(startTime).tz().format('dddd, MMMM Do, h:mma');

const styles: { [key: string]: SxProps } = {
  paper: {
    pt: 3,
    p: 2,
    containerType: 'inline-size'
  },
  rsvpInfo: {
    height: '50px'
  },
  largeButtons: {
    mr: 1
  }
};

export function LiveEventCard({ entity }: LiveEventCardProps) {
  const { data: socialProof } = useGetSocialProof(entity.id as string);
  const { i18n } = useLingui();
  const localStartTime = formatDate(entity.startTime);

  return (
    <>
      <EntityCard entity={entity} />
      <Paper sx={styles.paper}>
        <Box
          display="flex"
          flexDirection="row"
          justifyContent="space-between"
          alignContent="center"
        >
          <Box sx={styles.rsvpInfo}>
            <Typography fontWeight="500" fontSize="12px" lineHeight="18px">
              {localStartTime}
            </Typography>
            <Typography fontSize="12px" lineHeight="16px">
              {socialProof?.rsvpCount || 0}{' '}
              {i18n.t({ id: 'common.attending', message: 'attending' })}
            </Typography>
          </Box>
        </Box>
        <Box
          className="small-social-proof-buttons"
          flexDirection="row"
          justifyContent="space-between"
        >
          <RSVPButton
            entity={entity as EntityItem}
            sx={styles.largeButtons}
            variant="outlined"
          />
        </Box>
      </Paper>
    </>
  );
}
