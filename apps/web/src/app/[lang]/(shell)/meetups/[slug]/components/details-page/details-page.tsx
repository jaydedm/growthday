import { AspectRatio } from '@/components/aspect-ratio';
import { RenderHTML } from '@/libs/editor/html';
import { staticImages } from '@/utils/static-images';
import { Plural, Trans } from '@lingui/macro';
import {
  AccessTime,
  AssignmentOutlined,
  CalendarToday
} from '@mui/icons-material';
import { Box, Card, CardContent, Chip, Divider, Typography } from '@mui/material';
import Grid from '@mui/material/Unstable_Grid2/Grid2';
import dayjs from 'dayjs';
import Image from 'next/image';
import { Suspense } from 'react';
import { MeetupSelectedSet } from '../../../api/get/query-options';
import { TimezoneLabel } from '../../../components/timezone-label';
import { MeetupHeaderBanner } from './meetup-header-banner';
import { EndedCanceledThumbnailBanner } from './ended-canceled-thumbnail-banner';
import { HostInformation } from './host-information';
import { RsvpCountSkeleton } from './loading/rsvp-count-skeleton';
import { MeetupCta } from './meetup-cta';
import { MeetupUpdater } from './meetup-updater';
import { RsvpCount } from './rsvp-count';
import { RsvpStatus } from './rsvp-status';
import { HostMeetupMenu } from './meetup-menu';

type MeetupHeaderProps = Pick<DetailsPageProps, 'serverMeetup'>;

function MeetupHeader({ serverMeetup }: MeetupHeaderProps) {
  const duration = serverMeetup?.duration || 0;

  return (
    <>
      <Grid
        container
        justifyContent={'space-between'}
        alignItems={'center'}
        spacing={{ xs: 1, sm: 2 }}
        sx={{ minHeight: 53 }}
      >
        <Grid container spacing={{ xs: 1, sm: 2 }} sx={{ minHeight: 40 }}>
          <Grid xs={12} sm={'auto'}>
            <Typography variant="body2" alignItems={'center'} display={'flex'}>
              <CalendarToday
                fontSize="small"
                sx={{ mr: 0.5, display: 'inline-block' }}
              />
              {dayjs
                .utc(serverMeetup.startTime)
                .tz()
                .format('dddd, MMM D, YYYY H:mma')}
              <TimezoneLabel />
            </Typography>
          </Grid>
          <Grid xs={12} sm={'auto'}>
            <Typography variant="body2" alignItems={'center'} display={'flex'}>
              <AccessTime
                fontSize="small"
                sx={{ mr: 0.5, display: 'inline-block' }}
              />
              <Plural
                id="meetups.details.duration"
                value={duration}
                one="# minute"
                other="# minutes"
              />
            </Typography>
          </Grid>
          {serverMeetup.liveState === 'LIVE' && (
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
        </Grid>
        <Grid xs={'auto'}>
          <Suspense fallback={null}>
            <MeetupCta meetupSlug={serverMeetup.slugId} />
          </Suspense>
          <Suspense fallback={null}>
            <HostMeetupMenu meetupSlug={serverMeetup.slugId} />
          </Suspense>
        </Grid>
      </Grid>
      <Suspense fallback={null}>
        <MeetupHeaderBanner meetupSlug={serverMeetup.slugId} />
      </Suspense>
    </>
  );
}

type MeetupContentCardProps = Pick<DetailsPageProps, 'serverMeetup'>;

function MeetupContentCard({ serverMeetup }: MeetupContentCardProps) {
  const thumbnail = serverMeetup.thumbnail;

  return (
    <Card sx={{ mt: 3 }}>
      <AspectRatio sx={{ position: 'relative' }}>
        <Image
          src={thumbnail?.url ?? staticImages.blurhash}
          alt={serverMeetup.title}
          fill
          style={{ objectFit: 'cover' }}
          blurDataURL={staticImages.blurhash}
        />
        <Suspense fallback={null}>
          <Box
            sx={{
              position: 'absolute',
              top: 24,
              left: 24,
              zIndex: 2
            }}
          >
            <RsvpStatus meetupSlug={serverMeetup.slugId} />
          </Box>
        </Suspense>

        <EndedCanceledThumbnailBanner meetupSlug={serverMeetup.slugId} />
      </AspectRatio>
      <CardContent>
        <Grid
          container
          alignItems={'center'}
          justifyContent={'space-between'}
          spacing={1}
        >
          <Grid xs={12} sm={'auto'}>
            <HostInformation serverMeetup={serverMeetup} />
          </Grid>
          <Grid xs={12} sm={'auto'}>
            <Suspense fallback={<RsvpCountSkeleton />}>
              <RsvpCount meetupSlug={serverMeetup.slugId} />
            </Suspense>
          </Grid>
        </Grid>
        <Divider sx={{ my: 3 }} />
        <Typography gutterBottom>
          <AssignmentOutlined />{' '}
          <Trans id="meetups.details.agenda.title">Agenda</Trans>
        </Typography>
        <RenderHTML>{serverMeetup.agenda}</RenderHTML>
      </CardContent>
    </Card>
  );
}

/**
 * Props for the DetailsPage component
 */
export type DetailsPageProps = {
  // Static meetup fetched on server. Will not update with query cache
  // If realtime updates are required, move to client component with a useGetMeetup hook
  serverMeetup: MeetupSelectedSet;
};

/**
 * Renders the details page for a meetup
 * @param slug - slug of the meetup
 * @returns - The rendered component or null if meetup data is not available
 */
export function DetailsPage({ serverMeetup }: DetailsPageProps) {
  return (
    <Box>
      <MeetupUpdater slug={serverMeetup.slugId} />
      <MeetupHeader serverMeetup={serverMeetup} />
      <MeetupContentCard serverMeetup={serverMeetup} />
    </Box>
  );
}
