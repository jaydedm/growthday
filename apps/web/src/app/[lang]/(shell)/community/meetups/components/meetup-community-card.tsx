'use client';
import { MeetupLiveState } from '@/__generated__/API';
import { AspectRatio } from '@/components/aspect-ratio';
import ProfileAvatar from '@/components/profile/profile-avatar';
import { staticImages } from '@/utils/static-images';
import { Plural, Trans } from '@lingui/macro';
import {
  Box,
  Chip,
  Divider,
  Grid,
  Link,
  Skeleton,
  Typography
} from '@mui/material';
import dayjs from 'dayjs';
import Image from 'next/image';
import urlJoin from 'proper-url-join';
import { MeetupCtaWithEntity } from '../../../meetups/[slug]/components/details-page/meetup-cta';
import { useRouter } from 'next-nprogress-bar';
import { Suspense, useMemo } from 'react';
import { RsvpStatusWithMeetup } from '../../../meetups/[slug]/components/details-page/rsvp-status';
import { MeetupSelectedSet } from '../../../meetups/api/get/query-options';
import { TimezoneLabel } from '../../../meetups/components/timezone-label';

type MeetupCommunityCardDateProps = Pick<MeetupCommunityCardProps, 'meetup'>;

function MeetupCommunityCardDate({ meetup }: MeetupCommunityCardDateProps) {
  const duration = meetup.duration ?? 0;
  const isToday = dayjs.utc(meetup.startTime).tz().isToday();

  const liveStateBadge = useMemo(() => {
    switch (meetup.liveState) {
      case MeetupLiveState.LIVE:
        return (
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
        );
      case MeetupLiveState.ENDED:
        return (
          <Grid>
            <Chip
              color="default"
              size="small"
              sx={{
                borderRadius: 1
              }}
              label={
                <Trans id="community.meetups.card.endedBadge">ENDED</Trans>
              }
            />
          </Grid>
        );
      case MeetupLiveState.CANCELED:
        return (
          <Grid>
            <Chip
              color="default"
              size="small"
              sx={{
                borderRadius: 1
              }}
              label={
                <Trans id="community.meetups.card.canceledBadge">
                  CANCELED
                </Trans>
              }
            />
          </Grid>
        );
      default:
        return null;
    }
  }, [meetup.liveState]);

  const isCurrentYear = dayjs
    .utc(meetup.startTime)
    .tz()
    .isSame(dayjs.tz(), 'year');

  return (
    <Grid container alignItems="center" gap={1}>
      {liveStateBadge}
      <Grid>
        <Typography
          variant="body2"
          color={
            meetup.liveState === MeetupLiveState.LIVE
              ? 'error'
              : isToday && meetup.liveState === MeetupLiveState.UPCOMING
                ? 'secondary'
                : 'text.secondary'
          }
        >
          {dayjs
            .utc(meetup.startTime)
            .tz()
            .format(`dddd, MMM D,${isCurrentYear ? '' : ' YYYY'} h:mm A`)}
          <TimezoneLabel /> •{'  '}
          <Plural
            id="community.meetups.card.duration"
            value={duration}
            one="# minute"
            other="# minutes"
          />
        </Typography>
      </Grid>
    </Grid>
  );
}

export type MeetupCommunityCardProps = {
  meetup: MeetupSelectedSet;
  hideDivider?: boolean;
};

export function MeetupCommunityCard({
  meetup,
  hideDivider
}: MeetupCommunityCardProps) {
  const router = useRouter();

  const rsvpCount = meetup.rsvpCount ?? 0;
  const handleClick = () => {
    router.push(urlJoin('meetups', meetup.slugId));
  };

  return (
    <>
      <Box
        py={2}
        px={{ xs: 2, sm: 3 }}
        onClick={handleClick}
        sx={{ cursor: 'pointer' }}
      >
        <Grid container spacing={2} alignItems="center">
          <Grid item xs={12} md={meetup.thumbnail?.url ? 9 : 12}>
            <MeetupCommunityCardDate meetup={meetup} />
            <Typography variant="h6" component="h4" sx={{ mt: 1, mb: 2 }}>
              {meetup.title}
            </Typography>
            <Grid
              container
              alignItems="center"
              justifyContent="space-between"
              spacing={2}
            >
              <Grid item xs={12} sm="auto">
                <Box display="flex" alignItems="center" gap={1}>
                  <ProfileAvatar
                    profileImage={meetup.author?.profileImage}
                    displayName={meetup.author?.displayName}
                    size={24}
                  />
                  <Link
                    onClick={(e) => e.stopPropagation()}
                    href={urlJoin(
                      'profile',
                      meetup.author?.publicProfileId ?? ''
                    )}
                  >
                    {meetup.author?.displayName}
                  </Link>
                </Box>
              </Grid>
              <Grid item xs={12} sm="auto">
                <Box display="flex" alignItems="center" gap={2} minHeight={40}>
                  <Typography color="text.secondary" variant="body2">
                    <Plural
                      id="community.meetups.card.rsvpCount"
                      value={rsvpCount}
                      one={'# RSVP'}
                      other={'# RSVPs'}
                    />
                  </Typography>
                  <Box onClick={(e) => e.stopPropagation()}>
                    <Suspense
                      fallback={
                        <Skeleton
                          variant="rectangular"
                          width={70}
                          height={20}
                        />
                      }
                    >
                      <MeetupCtaWithEntity
                        meetup={meetup}
                        buttonVariant="outlined"
                        buttonSize="small"
                      />
                    </Suspense>
                  </Box>
                </Box>
              </Grid>
            </Grid>
          </Grid>
          {meetup.thumbnail?.url && (
            <Grid item xs={12} md={3}>
              <Box position="relative">
                <AspectRatio
                  ratio={[16, 9]}
                  sx={{ borderRadius: 1, overflow: 'hidden' }}
                >
                  <Image
                    fill
                    src={meetup.thumbnail?.url}
                    alt={meetup.title}
                    blurDataURL={staticImages.blurhash}
                  />
                </AspectRatio>
                <Suspense fallback={null}>
                  <Box position="absolute" bottom={8} right={8}>
                    <RsvpStatusWithMeetup meetup={meetup} />
                  </Box>
                </Suspense>
              </Box>
            </Grid>
          )}
        </Grid>
      </Box>
      {!hideDivider && <Divider />}
    </>
  );
}
