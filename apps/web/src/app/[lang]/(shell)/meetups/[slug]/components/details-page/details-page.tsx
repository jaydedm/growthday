'use client';
import { useGetEntity } from '@/api/entities/use-get-entity';
import {
  useGetCurrentUserProfile,
  useGetUserProfileById
} from '@/app/[lang]/(shell)/profile/api/user-profile/read/client';
import { RenderHTML } from '@/libs/editor/html';
import { Trans } from '@lingui/macro';
import { Box, Chip, Typography } from '@mui/material';
import dayjs from 'dayjs';
import { MeetupCta } from './meetup-cta';
import { useOnMeetupUpdate } from '../../../api/update';
import { meetupsStore } from '../../../store/meetups-store';
import { Meeting } from '../meeting/meeting';
import { isMeetupLive } from '../../../utils/meetup-state';

/**
 * Props for the DetailsPage component
 */
export type DetailsPageProps = {
  slug: string;
  lang: string;
};

/**
 * Renders the details page for a meetup
 * @param props - The component props
 * @returns - The rendered component or null if meetup data is not available
 */
export function DetailsPage({ slug, lang }: DetailsPageProps) {
  // Fetch meetup data using the provided slug
  const { data: meetup } = useGetEntity({ slugId: slug });
  // Subscribe to meetup updates
  useOnMeetupUpdate(slug);

  const isJoined = meetupsStore.useTracked.isJoined(slug);
  // Fetch current user's profile data
  const { data: userProfile } = useGetCurrentUserProfile();

  // Fetch host's public profile data
  const { data: hostPublicProfile } = useGetUserProfileById(
    meetup?.authorPublicProfileId
  );

  // Determine if the current user is the host of the meetup
  const isHost =
    !!userProfile?.publicProfileId &&
    userProfile?.publicProfileId === hostPublicProfile?.publicProfileId;

  // If meetup data is not available, return null
  if (!meetup) {
    return null;
  }

  if (isMeetupLive(meetup) && isJoined) {
    return <Meeting meetup={meetup} lang={lang} isHost={isHost} />;
  }

  return (
    <Box>
      {/* Meetup title */}
      <Typography variant="h5" component="h1" gutterBottom>
        {meetup.title}
      </Typography>

      {/* Meetup start time */}
      <Typography variant="body2">
        {dayjs.utc(meetup.startTime).tz().format('h:mm A [on] YYYY MMMM DD')}
      </Typography>

      {/* Meetup host */}
      <Typography variant="body2" gutterBottom>
        <Trans id="meetups.details.host-label">
          Hosted by {hostPublicProfile?.displayName}
        </Trans>
      </Typography>

      {/* Meetup live state */}
      <Box my={2}>
        <Chip label={meetup.liveState} size="small" />
      </Box>

      {/* Meetup description */}
      <RenderHTML>{meetup.description}</RenderHTML>

      {/* Meetup call-to-action */}
      <Box mt={2}>
        <MeetupCta meetup={meetup} isHost={isHost} />
      </Box>
    </Box>
  );
}
