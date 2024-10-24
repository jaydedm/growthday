'use client';
import { authStore } from '@/stores/auth-store';
import { Trans } from '@lingui/macro';
import { Avatar, Link, Stack, Typography } from '@mui/material';
import urlJoin from 'proper-url-join';
import { MeetupSelectedSet } from '../../../api/get/query-options';

export type HostInformationProps = {
  serverMeetup: MeetupSelectedSet;
};

export function HostInformationLoggedIn({
  serverMeetup
}: HostInformationProps) {
  const author = serverMeetup.author;
  const avatarUrl = author.profileImage?.url;

  const profileUrl = urlJoin('profile', author.publicProfileId);

  return (
    <Stack direction={'row'} alignItems={'center'} spacing={1}>
      <Avatar src={avatarUrl} alt={author?.displayName || ''} />
      <Typography variant="body2">
        <Trans id="meetups.details.hosted-by">
          Hosted by <Link href={profileUrl}>{author?.displayName}</Link>
        </Trans>
      </Typography>
    </Stack>
  );
}

export function HostInformation(props: HostInformationProps) {
  const loggedIn = authStore.useTracked.isSignedIn();

  if (!loggedIn) {
    return null;
  }

  return <HostInformationLoggedIn {...props} />;
}
