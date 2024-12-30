'use client';

import { useStreamEventRsvp } from '@/api/events/rsvp/read-client';
import { useAppStore } from '@/stores/app-store-provider';
import { Trans } from '@lingui/macro';
import {
  Button,
  Card,
  CardContent,
  CardMedia,
  Typography
} from '@mui/material';
import { useGetMeetup } from '../../../api/get/get-client';
import { MeetupSelectedSet } from '../../../api/get/query-options';
import { isAttending } from '../../../utils/attendee-status';
import { hasMeetupEnded, isMeetupCanceled } from '../../../utils/meetup-state';

export type MeetupHeaderBannerProps = {
  meetupSlug: MeetupSelectedSet['slugId'];
};

export function MeetupHeaderBanner({ meetupSlug }: MeetupHeaderBannerProps) {
  const appStore = useAppStore();
  const { data: meetup } = useGetMeetup(meetupSlug);

  const { data: eventRsvp } = useStreamEventRsvp(meetupSlug);

  const hasRsvpd = isAttending(eventRsvp);

  if (hasMeetupEnded(meetup)) {
    return (
      <Card
        variant="outlined"
        sx={{
          p: 1,
          mt: 3,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexDirection: {
            md: 'row',
            xs: 'column'
          }
        }}
      >
        <CardContent>
          <Typography variant="h6">
            {hasRsvpd ? (
              <Trans id="meetups.details.ended-header-banner.rsvp.title">
                How was the Meetup?
              </Trans>
            ) : (
              <Trans id="meetups.details.ended-header-banner.non-rsvp.title">
                Interested in more meetups?
              </Trans>
            )}
          </Typography>
          <Typography>
            {hasRsvpd ? (
              <Trans id="meetups.details.ended-header-banner.rsvp.subtitle">
                Thank you for attending! Please share your feedback and help us
                improve :)
              </Trans>
            ) : (
              <Trans id="meetups.details.ended-header-banner.non-rsvp.subtitle">
                We have more meetups for you to explore
              </Trans>
            )}
          </Typography>
        </CardContent>
        <CardMedia>
          {hasRsvpd ? (
            <Button
              sx={{ minWidth: 130 }}
              onClick={() => appStore.set.feedbackOpen(true)}
            >
              <Trans id="meetups.details.ended-header-banner.rsvp.feedback-button">
                Give Feedback
              </Trans>
            </Button>
          ) : (
            <Button href="/community/meetups" sx={{ minWidth: 130 }}>
              <Trans id="meetups.details.ended-header-banner.non-rsvp.explore-button">
                Explore Meetups
              </Trans>
            </Button>
          )}
        </CardMedia>
      </Card>
    );
  } else if (isMeetupCanceled(meetup)) {
    return (
      <Card
        variant="outlined"
        sx={{
          p: 1,
          mt: 3,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexDirection: {
            md: 'row',
            xs: 'column'
          }
        }}
      >
        <CardContent>
          <Typography variant="h6">
            <Trans id="meetups.details.canceled-header-banner.rsvp.title">
              This meetup is canceled
            </Trans>
          </Typography>
          <Typography>
            <Trans id="meetups.details.ended-header-banner.non-rsvp.subtitle">
              We have more meetups for you to explore
            </Trans>
          </Typography>
        </CardContent>
        <CardMedia>
          <Button href="/community/meetups" sx={{ minWidth: 130 }}>
            <Trans id="meetups.details.ended-header-banner.non-rsvp.explore-button">
              Explore Meetups
            </Trans>
          </Button>
        </CardMedia>
      </Card>
    );
  }

  return null;
}
