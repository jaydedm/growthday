'use client';
import React from 'react';
import {
  Popover,
  List,
  ListItemIcon,
  ListItemText,
  IconButton,
  ListItemButton
} from '@mui/material';
import {
  bindDialog,
  bindPopover,
  bindTrigger,
  usePopupState
} from 'material-ui-popup-state/hooks';
import CloseIcon from '@mui/icons-material/Close';
import MenuBookIcon from '@mui/icons-material/MenuBook';
import FlagIcon from '@mui/icons-material/OutlinedFlag';
import MoreVertIcon from '@mui/icons-material/MoreVert';
import { MeetupSelectedSet } from '../../../api/get/query-options';
import { useGetMeetup } from '../../../api/get/get-client';
import { isAttending, isHost } from '../../../utils/attendee-status';
import { useStreamCurrentUserProfile } from '@/app/[lang]/(shell)/profile/api/user-profile/read/client';
import { appStore } from '@/stores/app-store';
import { Trans } from '@lingui/macro';
import { useDeleteRsvp } from '@/api/events/rsvp/delete';
import useStableCallback from '@/hooks/use-stable-callback';
import { snackbarStore } from '@/stores/snackbar-store';
import { useLingui } from '@lingui/react';
import { useStreamEventRsvp } from '@/api/events/rsvp/read-client';
import { hasMeetupEnded, isMeetupCanceled } from '../../../utils/meetup-state';
import { useUpdateMeetup } from '../../../api/update';
import { MeetupLiveState } from '@/__generated__/API';
import { CommunityGuidelinesDialog } from './community-guidelines-dialog';

type MeetupMenuProps = {
  meetup: MeetupSelectedSet;
  host?: boolean;
  attending?: boolean;
};

function MeetupMenu({ meetup, host, attending }: MeetupMenuProps) {
  const lingui = useLingui();
  const popupState = usePopupState({
    variant: 'popover'
  });

  const handleFeedback = useStableCallback(() => {
    appStore.set.feedbackOpen(true);
    popupState.close();
  });

  const { mutate: deleteRsvp } = useDeleteRsvp();
  const handleCancelRsvp = useStableCallback(() => {
    deleteRsvp(
      { parentId: meetup.slugId, isMeetup: true },
      {
        onError() {
          snackbarStore.set.create(
            'error',
            lingui.i18n.t('error.something-went-wrong')
          );
        }
      }
    );
    popupState.close();
  });

  const { mutate: updateMeetup } = useUpdateMeetup();
  const handleCancelMeetup = useStableCallback(() => {
    updateMeetup(
      { slugId: meetup.slugId, liveState: MeetupLiveState.CANCELED },
      {
        onError() {
          snackbarStore.set.create(
            'error',
            lingui.i18n.t('error.something-went-wrong')
          );
        }
      }
    );
    popupState.close();
  });

  const ended = hasMeetupEnded(meetup);
  const canceled = isMeetupCanceled(meetup);

  const communityGuidelinesDialogState = usePopupState({ variant: 'dialog' });
  const handleCommunityGuidelinesClick = useStableCallback(() => {
    communityGuidelinesDialogState.open();
    popupState.close();
  });

  return (
    <>
      <CommunityGuidelinesDialog
        {...bindDialog(communityGuidelinesDialogState)}
      />
      <IconButton {...bindTrigger(popupState)}>
        <MoreVertIcon />
      </IconButton>
      <Popover
        {...bindPopover(popupState)}
        anchorOrigin={{
          vertical: 'bottom',
          horizontal: 'right'
        }}
        transformOrigin={{
          vertical: 'top',
          horizontal: 'right'
        }}
      >
        <List>
          {ended || canceled ? null : host ? (
            <ListItemButton onClick={handleCancelMeetup}>
              <ListItemIcon>
                <CloseIcon />
              </ListItemIcon>
              <ListItemText
                primary={
                  <Trans id="meetup.details.menu.cancelMeetup">
                    Cancel Meetup
                  </Trans>
                }
              />
            </ListItemButton>
          ) : attending ? (
            <ListItemButton onClick={handleCancelRsvp}>
              <ListItemIcon>
                <CloseIcon />
              </ListItemIcon>
              <ListItemText
                primary={
                  <Trans id="meetup.details.menu.cancelRsvp">Cancel RSVP</Trans>
                }
              />
            </ListItemButton>
          ) : null}
          <ListItemButton onClick={handleCommunityGuidelinesClick}>
            <ListItemIcon>
              <MenuBookIcon />
            </ListItemIcon>
            <ListItemText
              primary={
                <Trans id="meetup.details.menu.communityGuidelines">
                  Community Guidelines
                </Trans>
              }
            />
          </ListItemButton>
          <ListItemButton onClick={handleFeedback}>
            <ListItemIcon>
              <FlagIcon sx={{ color: 'error.main' }} />
            </ListItemIcon>
            <ListItemText
              primary={
                <Trans id="meetup.details.menu.report">Report Meetup</Trans>
              }
              sx={{ color: 'error.main' }}
            />
          </ListItemButton>
        </List>
      </Popover>
    </>
  );
}

export type HostMeetupMenuProps = {
  meetupSlug: MeetupSelectedSet['slugId'];
};

export function HostMeetupMenu({ meetupSlug }: HostMeetupMenuProps) {
  const { data: meetup } = useGetMeetup(meetupSlug);
  const { data: currentUserProfile } = useStreamCurrentUserProfile();
  const { data: rsvp } = useStreamEventRsvp(meetupSlug);

  const host = isHost(meetup, currentUserProfile?.publicProfileId);
  const attending = isAttending(rsvp);

  if (!meetup) {
    return null;
  }

  return <MeetupMenu meetup={meetup} host={host} attending={attending} />;
}
