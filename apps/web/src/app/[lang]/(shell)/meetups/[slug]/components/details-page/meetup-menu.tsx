'use client';
import { MeetupLiveState } from '@/__generated__/API';
import { useDeleteRsvp } from '@/api/events/rsvp/delete';
import { useStreamEventRsvp } from '@/api/events/rsvp/read-client';
import { useStreamCurrentUserProfile } from '@/app/[lang]/(shell)/profile/api/user-profile/read/client';
import useStableCallback from '@/hooks/use-stable-callback';
import { useAppStore } from '@/stores/app-store-provider';
import { snackbarStore } from '@/stores/snackbar-store';
import { Trans } from '@lingui/macro';
import { useLingui } from '@lingui/react';
import CloseIcon from '@mui/icons-material/Close';
import MenuBookIcon from '@mui/icons-material/MenuBook';
import MoreVertIcon from '@mui/icons-material/MoreVert';
import FlagIcon from '@mui/icons-material/OutlinedFlag';
import {
  IconButton,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Popover
} from '@mui/material';
import {
  bindDialog,
  bindPopover,
  bindTrigger,
  usePopupState
} from 'material-ui-popup-state/hooks';
import { useGetMeetup } from '../../../api/get/get-client';
import { MeetupSelectedSet } from '../../../api/get/query-options';
import { useUpdateMeetup } from '../../../api/update';
import { isAttending, isHost } from '../../../utils/attendee-status';
import { hasMeetupEnded, isMeetupCanceled } from '../../../utils/meetup-state';
import { CommunityGuidelinesDialog } from './community-guidelines-dialog';
import urlJoin from 'proper-url-join';
import { EditOutlined } from '@mui/icons-material';

type MeetupMenuProps = {
  meetup: MeetupSelectedSet;
  host?: boolean;
  attending?: boolean;
};

function MeetupMenu({ meetup, host, attending }: MeetupMenuProps) {
  const appStore = useAppStore();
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
        reviewing={true}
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
          {!ended && !canceled && (
            <>
              {host && (
                <>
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
                  <ListItemButton
                    href={urlJoin('meetups', meetup.slugId, 'edit')}
                  >
                    <ListItemIcon>
                      <EditOutlined />
                    </ListItemIcon>
                    <ListItemText
                      primary={
                        <Trans id="meetup.details.menu.editMeetup">
                          Edit Meetup
                        </Trans>
                      }
                    />
                  </ListItemButton>
                </>
              )}

              {attending && (
                <ListItemButton onClick={handleCancelRsvp}>
                  <ListItemIcon>
                    <CloseIcon />
                  </ListItemIcon>
                  <ListItemText
                    primary={
                      <Trans id="meetup.details.menu.cancelRsvp">
                        Cancel RSVP
                      </Trans>
                    }
                  />
                </ListItemButton>
              )}
            </>
          )}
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
