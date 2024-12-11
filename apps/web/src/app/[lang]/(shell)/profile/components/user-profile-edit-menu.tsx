import IconButton from '@mui/material/IconButton';
import EditIcon from '@mui/icons-material/Edit';
import { Box, Menu, MenuItem } from '@mui/material';
import useStableCallback from '@/hooks/use-stable-callback';
import { Trans } from '@lingui/macro';
import { useLingui } from '@lingui/react';
import { UserProfileEditNameDialog } from '@/app/[lang]/(shell)/profile/components/user-profile-edit-name-dialog';
import {
  bindDialog,
  bindPopover,
  bindTrigger,
  usePopupState
} from 'material-ui-popup-state/hooks';
import { UserProfileProps } from '../types';
import urlJoin from 'proper-url-join';
import { useRouter } from '@/hooks/use-router';

export type UserProfileEditMenuProps = Pick<UserProfileProps, 'profile'> & {
  onEditProfilePicture(): void;
  onEditCover(): void;
};

/**
 * Menu for user profile card
 * @param profile - user profile
 * @param onEditProfilePicture - function to handle editing profile picture
 * @param onEditCover - function to handle editing cover picture
 */
export function UserProfileEditMenu({
  profile,
  onEditProfilePicture,
  onEditCover
}: UserProfileEditMenuProps) {
  const { i18n } = useLingui();

  const menuPopupState = usePopupState({
    variant: 'popover'
  });
  const editNameDialogState = usePopupState({
    variant: 'dialog'
  });

  const handleNameEditOpen = useStableCallback(() => {
    editNameDialogState.open();
    menuPopupState.close();
  });

  const handleNameEditClose = useStableCallback(() => {
    editNameDialogState.close();
  });

  const handleChangeProfilePicture = useStableCallback(() => {
    onEditProfilePicture();
    menuPopupState.close();
  });

  const handleChangeCoverPicture = useStableCallback(() => {
    onEditCover();
    menuPopupState.close();
  });

  const router = useRouter();
  const handleViewPublicProfile = useStableCallback(() => {
    router.push(urlJoin('profile', profile.publicProfileId));
  });

  return (
    <>
      <Box position={'absolute'} right={8} top={8} zIndex={1}>
        <IconButton
          {...bindTrigger(menuPopupState)}
          aria-label={i18n.t({
            id: 'user-profile.edit-menu.edit-profile-photo',
            message: 'Edit Profile Photo'
          })}
          sx={{
            backgroundColor: '#FFF',
            color: '#000',
            '&:hover': {
              backgroundColor: '#000',
              color: '#FFF'
            }
          }}
        >
          <EditIcon />
        </IconButton>
        <Menu {...bindPopover(menuPopupState)}>
          <MenuItem onClick={handleChangeProfilePicture}>
            {profile.profileImage?.url ? (
              <Trans id={'user-profile.edit-menu.edit-profile-photo'}>
                Edit Profile Photo
              </Trans>
            ) : (
              <Trans id={'user-profile.edit-menu.upload-profile-photo'}>
                Upload Profile Photo
              </Trans>
            )}
          </MenuItem>
          <MenuItem onClick={handleChangeCoverPicture}>
            {profile.cover?.url ? (
              <Trans id={'user-profile.edit-menu.edit-cover-photo'}>
                Edit Cover Photo
              </Trans>
            ) : (
              <Trans id={'user-profile.edit-menu.upload-cover-photo'}>
                Upload Cover Photo
              </Trans>
            )}
          </MenuItem>
          <MenuItem
            {...bindTrigger(editNameDialogState)}
            onClick={handleNameEditOpen}
          >
            <Trans id={'user-profile.edit-menu.edit-name'}>
              Edit Display Name
            </Trans>
          </MenuItem>
          <MenuItem onClick={handleViewPublicProfile}>
            <Trans id={'user-profile.edit-menu.view-profile'}>
              View Public Profile
            </Trans>
          </MenuItem>
        </Menu>
      </Box>
      <UserProfileEditNameDialog
        {...bindDialog(editNameDialogState)}
        closeDialog={handleNameEditClose}
        profile={profile}
      />
    </>
  );
}
