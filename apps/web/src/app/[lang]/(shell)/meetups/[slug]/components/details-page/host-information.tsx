'use client';
import ProfileAvatar from '@/components/profile/profile-avatar';
import { useAuthStore } from '@/stores/auth-store-provider';
import { Trans } from '@lingui/macro';
import { Link, Stack, Typography } from '@mui/material';
import urlJoin from 'proper-url-join';
import { MeetupSelectedSet } from '../../../api/get/query-options';

export type HostInformationProps = {
  serverMeetup: MeetupSelectedSet;
};

export function HostInformationLoggedIn({
  serverMeetup
}: HostInformationProps) {
  const authStore = useAuthStore();
  const author = serverMeetup.author;
  const displayName = author?.displayName || '';

  const profileUrl = urlJoin('profile', author.publicProfileId);

  return (
    <Stack direction={'row'} alignItems={'center'} spacing={1}>
      <ProfileAvatar
        profileImage={author.profileImage}
        displayName={displayName}
      />
      <Typography variant="body2">
        <Trans id="meetups.details.hosted-by">
          Hosted by <Link href={profileUrl}>{displayName}</Link>
        </Trans>
      </Typography>
    </Stack>
  );
}

export function HostInformation(props: HostInformationProps) {
  const authStore = useAuthStore();
  const loggedIn = authStore.useTracked.isSignedIn();

  if (!loggedIn) {
    return null;
  }

  return <HostInformationLoggedIn {...props} />;
}
