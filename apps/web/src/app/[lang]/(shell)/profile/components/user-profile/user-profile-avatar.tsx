'use client';
import {
  Avatar,
  Box,
  DialogContent,
  IconButton,
  ListItemIcon,
  MenuItem
} from '@mui/material';
import { UserProfileProps } from '@/app/[lang]/(shell)/profile/components/user-profile/user-profile-card';
import AddAPhotoOutlinedIcon from '@mui/icons-material/AddAPhotoOutlined';
import {
  UploadResizeImage,
  UploadResizeImageProps
} from '@/components/image-resize/upload-resize-image';
import {
  forwardRef,
  useImperativeHandle,
  useMemo,
  useRef,
  useState
} from 'react';
import { ImageFile } from '@/utils/compress-image';
import { useS3Images } from '@/hooks/use-s3-images';
import useStableCallback from '@/hooks/use-stable-callback';
import {
  ImageUpload,
  ImageUploadProps
} from '@/components/image-upload-list/image-upload-item';
import Backdrop from '@mui/material/Backdrop';
import CircularProgress from '@mui/material/CircularProgress';
import { useLingui } from '@lingui/react';
import { snackbarStore } from '@/stores/snackbar-store';
import { useUpdateUserProfile } from '@/app/[lang]/(shell)/profile/api/user-profile/update';
import Dialog, { DialogProps } from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import { Trans } from '@lingui/macro';
import CloseIcon from '@mui/icons-material/Close';
import ButtonBase from '@mui/material/ButtonBase';
import ListItemText from '@mui/material/ListItemText';
import UploadIcon from '@mui/icons-material/UploadOutlined';
import DeleteIcon from '@mui/icons-material/DeleteOutlined';
import { remove } from '@aws-amplify/storage';
import { UserProfileSelectionSetResponse } from '@/app/[lang]/(shell)/profile/api/user-profile/read/query-options';
import {
  bindDialog,
  bindTrigger,
  usePopupState
} from 'material-ui-popup-state/hooks';

type ProfilePictureEditDialogContentProps = Omit<
  ProfilePictureEditDialogProps,
  'open' | 'onClose'
>;

/**
 * Content of profile picture edit dialog
 * @param closeDialog - function to close the dialog
 * @param onImageSelected - function to handle image selection
 * @param profileImage - existing profile image
 */
function ProfilePictureEditDialogContent({
  closeDialog,
  onImageSelected,
  profileImage
}: ProfilePictureEditDialogContentProps) {
  // On selecting a new image
  const handleImageSelected: UploadResizeImageProps['onImageSelected'] =
    useStableCallback(async (...args) => {
      const s3Key = profileImage?.s3Key;
      onImageSelected?.(...args);
      closeDialog?.();
      // Remove previous profile picture
      if (s3Key) {
        try {
          await remove({ path: s3Key });
        } catch {
          // Fail silently
        }
      }
    });

  const { mutate: updateUserProfile } = useUpdateUserProfile();

  // Remove the image from storage and update user profile
  const onRemoveImage = useStableCallback(async () => {
    closeDialog?.();
    if (profileImage?.s3Key) {
      updateUserProfile({
        profileImage: null
      });
      try {
        await remove({ path: profileImage.s3Key });
      } catch {
        // Fail silently
      }
    }
  });

  return (
    <>
      <DialogTitle>
        <Trans id="user-profile.profile-picture.edit-title">
          Edit Profile Photo
        </Trans>
        <IconButton
          aria-label="close"
          onClick={closeDialog}
          sx={{
            position: 'absolute',
            right: 8,
            top: 8
          }}
        >
          <CloseIcon />
        </IconButton>
      </DialogTitle>
      <DialogContent sx={{ px: 0 }}>
        <UploadResizeImage
          cropShape={'round'}
          onImageSelected={handleImageSelected}
          aspectRatio={USER_PROFILE_AVATAR_ASPECT_RATIO}
        >
          {(getRootProps) => (
            <MenuItem {...getRootProps()} sx={{ py: 1.5 }}>
              <ListItemIcon>
                <UploadIcon fontSize="small" />
              </ListItemIcon>
              <ListItemText>
                <Trans id={'user-profile.profile-picture.edit.upload'}>
                  Upload image
                </Trans>
              </ListItemText>
            </MenuItem>
          )}
        </UploadResizeImage>
        <MenuItem sx={{ py: 1.5 }} onClick={onRemoveImage}>
          <ListItemIcon>
            <DeleteIcon fontSize="small" />
          </ListItemIcon>
          <ListItemText>
            <Trans id={'user-profile.profile-picture.edit.remove'}>
              Remove
            </Trans>
          </ListItemText>
        </MenuItem>
      </DialogContent>
    </>
  );
}

type ProfilePictureEditDialogProps = {
  onImageSelected?: UploadResizeImageProps['onImageSelected'];
  profileImage: UserProfileSelectionSetResponse['profileImage'];
  closeDialog?(): void;
} & DialogProps;

function ProfilePictureEditDialog({
  onImageSelected,
  profileImage,
  closeDialog,
  ...rest
}: ProfilePictureEditDialogProps) {
  return (
    <Dialog maxWidth={'xs'} fullWidth {...rest}>
      <ProfilePictureEditDialogContent
        closeDialog={closeDialog}
        onImageSelected={onImageSelected}
        profileImage={profileImage}
      />
    </Dialog>
  );
}

type OwnerProfilePictureProps = {
  profilePictureHref: string | undefined | null;
} & Pick<UserProfileAvatarProps, 'profile'>;

/**
 * Component to be shown to profile owner. Allows them to upload and remove profile picture
 * @param profilePictureHref - image url
 * @param profile - user profile
 * @param ref - custom ref to externally edit profile image
 */
const OwnerProfilePicture = forwardRef<
  UserProfileAvatarRef,
  OwnerProfilePictureProps
>(({ profilePictureHref, profile }, ref) => {
  // Temporary image shown during upload
  const [selectedImage, setSelectedImage] = useState<ImageFile | null>(null);

  // Remove the temporary image
  const handleRemoveSelectedImage = useStableCallback(() =>
    setSelectedImage(null)
  );

  // Show the image and start upload
  const handleImageSelected: UploadResizeImageProps['onImageSelected'] =
    useStableCallback((image) => {
      setSelectedImage(image);
    });

  const lingui = useLingui();

  // Reset state if upload fails
  const onUploadError = useStableCallback(() => {
    snackbarStore.set.create(
      'error',
      lingui.i18n.t({
        id: 'user-profile.profile-image.upload-error',
        message: 'Failed to upload image. Please try again later!'
      })
    );
    handleRemoveSelectedImage();
  });

  // On uploading a profile image, update the image in user profile
  const { mutateAsync: updateProfile } = useUpdateUserProfile();
  const onUpload: ImageUploadProps['onUpload'] = useStableCallback(
    async (_, uploadedImage) => {
      try {
        await updateProfile({
          profileImage: {
            height: uploadedImage.height,
            width: uploadedImage.width,
            s3Key: uploadedImage.s3Key
          }
        });
        setSelectedImage(null);
      } catch {
        onUploadError();
      }
    }
  );

  // Dialog for editing existing profile image
  const editDialogState = usePopupState({ variant: 'dialog' });

  const openEditModal = useStableCallback(() => editDialogState.open());
  const closeEditModal = useStableCallback(() => editDialogState.close());

  const avatarRef = useRef<HTMLDivElement>(null);

  // Allow editing profile image externally
  // Required for edit menu of the profile card
  useImperativeHandle(
    ref,
    () => ({
      edit: () => {
        if (profile.profileImage?.s3Key) {
          openEditModal();
        } else {
          avatarRef.current?.click();
        }
      }
    }),
    [openEditModal, profile.profileImage?.s3Key]
  );

  const avatar = useMemo(() => {
    // If an image was selected to be uploaded
    if (selectedImage) {
      return (
        <ImageUpload
          feature={'user-profile'}
          imageFile={selectedImage}
          onUpload={onUpload}
          onRemove={handleRemoveSelectedImage}
          onUploadError={onUploadError}
          access={'protected'}
        >
          {({ progress }) => (
            <Box position={'relative'}>
              {/*Backdrop is always black*/}
              <Backdrop
                open={true}
                sx={{
                  position: 'absolute',
                  borderRadius: '50%',
                  top: 0,
                  left: 0,
                  right: 0,
                  bottom: 0,
                  zIndex: 1
                }}
              >
                <CircularProgress
                  variant={'determinate'}
                  value={progress}
                  sx={{
                    color: (theme) => theme.palette.common.white
                  }}
                />
              </Backdrop>
              <Avatar
                alt={lingui.i18n.t({
                  id: 'user-profile.profile-image.edit-placeholder',
                  message: 'Edit profile picture'
                })}
                src={selectedImage?.url}
                sx={{
                  width: USER_PROFILE_AVATAR_SIZE,
                  height: USER_PROFILE_AVATAR_SIZE,
                  backgroundColor: (theme) => theme.palette.grey[100],
                  border: (theme) =>
                    `4px solid ${theme.palette.mode === 'dark' ? theme.palette.grey[500] : theme.palette.common.white}`
                }}
              />
            </Box>
          )}
        </ImageUpload>
      );
    } else if (profile.profileImage?.s3Key) {
      // If profile image exists
      return (
        <>
          <ProfilePictureEditDialog
            profileImage={profile.profileImage}
            onImageSelected={handleImageSelected}
            closeDialog={closeEditModal}
            {...bindDialog(editDialogState)}
          />
          <ButtonBase disableRipple {...bindTrigger(editDialogState)}>
            <Avatar
              alt={lingui.i18n.t({
                id: 'user-profile.profile-image.edit-placeholder',
                message: 'Edit profile picture'
              })}
              src={profilePictureHref ?? ''}
              sx={{
                width: USER_PROFILE_AVATAR_SIZE,
                height: USER_PROFILE_AVATAR_SIZE,
                backgroundColor: (theme) => theme.palette.grey[100],
                border: (theme) => `4px solid ${theme.palette.common.white}`
              }}
            />
          </ButtonBase>
        </>
      );
    } else {
      // No profile image
      return (
        <UploadResizeImage
          cropShape={'round'}
          onImageSelected={handleImageSelected}
          aspectRatio={USER_PROFILE_AVATAR_ASPECT_RATIO}
        >
          {(getRootProps) => (
            <ButtonBase {...getRootProps()} disableRipple>
              <Avatar
                ref={avatarRef}
                alt={lingui.i18n.t({
                  id: 'user-profile.profile-image.upload-placeholder',
                  message: 'Upload profile picture'
                })}
                sx={{
                  width: USER_PROFILE_AVATAR_SIZE,
                  height: USER_PROFILE_AVATAR_SIZE,
                  backgroundColor: (theme) => theme.palette.grey[100],
                  border: (theme) => `1px dashed ${theme.palette.primary.main}`
                }}
              >
                <AddAPhotoOutlinedIcon color={'primary'} fontSize={'large'} />
              </Avatar>
            </ButtonBase>
          )}
        </UploadResizeImage>
      );
    }
  }, [
    closeEditModal,
    editDialogState,
    handleImageSelected,
    handleRemoveSelectedImage,
    lingui.i18n,
    onUpload,
    onUploadError,
    profile.profileImage,
    profilePictureHref,
    selectedImage
  ]);

  return <>{avatar}</>;
});
OwnerProfilePicture.displayName = 'EditProfilePicture';

export type UserProfileAvatarProps = Pick<
  UserProfileProps,
  'profile' | 'isOwner'
>;

export const USER_PROFILE_AVATAR_SIZE = 160;
export const USER_PROFILE_AVATAR_ASPECT_RATIO = 1;

export type UserProfileAvatarRef = {
  edit(): void;
};

/**
 * Component for rendering profile picture avatar
 * @param profile - user profile
 * @param isOwner - used to allow editing of profile picture
 * @param ref - custom ref to externally edit profile image
 */
export const UserProfileAvatar = forwardRef<
  UserProfileAvatarRef,
  UserProfileAvatarProps
>(({ profile, isOwner }, ref) => {
  const [{ data: image }] = useS3Images(profile.profileImage?.s3Key);
  const src = image?.url.href;
  const lingui = useLingui();

  if (isOwner) {
    return (
      <OwnerProfilePicture
        profile={profile}
        ref={ref}
        profilePictureHref={src}
      />
    );
  }

  return (
    <Avatar
      alt={
        profile.displayName ??
        lingui.i18n.t({
          id: 'user-profile.profile-image.alt-text',
          message: 'Profile picture'
        })
      }
      src={src}
      sx={{
        width: USER_PROFILE_AVATAR_SIZE,
        height: USER_PROFILE_AVATAR_SIZE,
        border: (theme) =>
          `4px solid ${theme.palette.mode === 'dark' ? theme.palette.grey[500] : theme.palette.common.white}`
      }}
    />
  );
});

UserProfileAvatar.displayName = 'UserProfileAvatar';
