'use client';
import { Trans } from '@lingui/macro';
import { Unstable_Grid2 as Grid, Chip } from '@mui/material';
import { useGetMeetup } from '../../../api/get/get-client';

export type DetailsHeaderLiveTagProps = {
  meetupSlug: string;
};

export function DetailsHeaderLiveTag({
  meetupSlug
}: DetailsHeaderLiveTagProps) {
  const { data: meetup } = useGetMeetup(meetupSlug);
  return (
    <>
      {meetup?.liveState === 'LIVE' && (
        <Grid>
          <Chip
            color="error"
            size="small"
            sx={{
              borderRadius: 1
            }}
            label={<Trans id="community.meetups.card.liveBadge">LIVE</Trans>}
          />
        </Grid>
      )}
    </>
  );
}
