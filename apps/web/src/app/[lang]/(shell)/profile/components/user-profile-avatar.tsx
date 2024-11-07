import {
  UploadResizeImageProps,
  UploadResizeImage
} from '@/components/image-resize/upload-resize-image';
import useStableCallback from '@/hooks/use-stable-callback';
import { snackbarStore } from '@/stores/snackbar-store';
import { ImageFile } from '@/utils/compress-image';
import { Trans, useLingui } from '@lingui/react';
import {
  Avatar,
  Backdrop,
  Box,
  ButtonBase,
  CircularProgress,
  Dialog,
  DialogContent,
  DialogProps,
  DialogTitle,
  IconButton,
  ListItemIcon,
  ListItemText,
  MenuItem
} from '@mui/material';
import {
  usePopupState,
  bindDialog,
  bindTrigger
} from 'material-ui-popup-state/hooks';
import {
  forwardRef,
  useState,
  useRef,
  useImperativeHandle,
  useMemo
} from 'react';
import { UserProfileSelectionSetResponse } from '../api/user-profile/read/query-options';
import { useUpdateUserProfile } from '../api/user-profile/update';
import { UserProfileProps } from '../types';
import {
  CdnImageUpload,
  CdnImageUploadProps
} from '@/components/cdn-image-upload/cdn-image-upload-item';
import dayjs from 'dayjs';
import AddAPhotoOutlinedIcon from '@mui/icons-material/AddAPhotoOutlined';
import CloseIcon from '@mui/icons-material/Close';
import UploadIcon from '@mui/icons-material/UploadOutlined';
import DeleteIcon from '@mui/icons-material/DeleteOutlined';
import PhotoOutlinedIcon from '@mui/icons-material/PhotoOutlined';
import { useDeleteCdnImage } from '@/api/cdn/delete';
import { CdnImageLightbox } from '@/components/cdn-image-upload/cdn-image-lightbox';
import { useBoolean } from 'usehooks-ts';
import { compact } from 'lodash-es';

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
  const { mutateAsync: deleteImage } = useDeleteCdnImage();
  // On selecting a new image
  const handleImageSelected: UploadResizeImageProps['onImageSelected'] =
    useStableCallback(async (...args) => {
      onImageSelected?.(...args);
      closeDialog?.();
      // Remove previous profile picture
      if (profileImage?.cdnId) {
        try {
          await deleteImage({ id: profileImage.cdnId });
        } catch {
          // Fail silently
        }
      }
    });

  const { mutate: updateUserProfile } = useUpdateUserProfile();

  // Remove the image from storage and update user profile
  const onRemoveImage = useStableCallback(async () => {
    closeDialog?.();
    if (profileImage?.cdnId) {
      updateUserProfile({
        profileImage: null
      });
      try {
        await deleteImage({ id: profileImage.cdnId });
      } catch {
        // Fail silently
      }
    }
  });

  const {
    value: isLightBoxOpen,
    setTrue: openLightbox,
    setFalse: closeLightBox
  } = useBoolean();

  const lightboxImages = useMemo(() => compact([profileImage]), [profileImage]);
  const canViewImage = lightboxImages.length > 0;

  return (
    <>
      {canViewImage && (
        <CdnImageLightbox
          images={lightboxImages}
          open={isLightBoxOpen}
          close={closeLightBox}
          index={0}
        />
      )}
      <Dialog maxWidth={'xs'} fullWidth {...rest}>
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
            {(getRootProps) => {
              const { isDragActive, ...buttonProps } = getRootProps();
              return (
                <MenuItem {...buttonProps} sx={{ py: 1.5 }}>
                  <ListItemIcon>
                    <UploadIcon fontSize="small" />
                  </ListItemIcon>
                  <ListItemText>
                    <Trans id={'user-profile.profile-picture.edit.upload'}>
                      Upload image
                    </Trans>
                  </ListItemText>
                </MenuItem>
              );
            }}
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
          {canViewImage && (
            <MenuItem sx={{ py: 1.5 }} onClick={openLightbox}>
              <ListItemIcon>
                <PhotoOutlinedIcon fontSize="small" />
              </ListItemIcon>
              <ListItemText>
                <Trans id={'user-profile.profile-picture.edit.view'}>
                  View Image
                </Trans>
              </ListItemText>
            </MenuItem>
          )}
        </DialogContent>
      </Dialog>
    </>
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

  const partitionId = `profile-image-${dayjs.tz().format('YYYY-MM')}`;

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
  const onUpload: CdnImageUploadProps['onUpload'] = useStableCallback(
    async (_, uploadedImage) => {
      try {
        await updateProfile({
          profileImage: uploadedImage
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
        if (profile.profileImage?.url) {
          openEditModal();
        } else {
          avatarRef.current?.click();
        }
      }
    }),
    [openEditModal, profile.profileImage?.url]
  );

  const avatar = useMemo(() => {
    // If an image was selected to be uploaded
    if (selectedImage) {
      return (
        <CdnImageUpload
          partitionId={partitionId}
          imageFile={selectedImage}
          onUpload={onUpload}
          onRemove={handleRemoveSelectedImage}
          onUploadError={onUploadError}
        >
          {() => (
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
                  variant={'indeterminate'}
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
        </CdnImageUpload>
      );
    } else if (profile.profileImage?.url) {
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
          {(getRootProps) => {
            const { isDragActive, ...buttonProps } = getRootProps();
            return (
              <ButtonBase {...buttonProps} disableRipple>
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
                    border: (theme) =>
                      `1px dashed ${theme.palette.primary.main}`
                  }}
                >
                  <AddAPhotoOutlinedIcon color={'primary'} fontSize={'large'} />
                </Avatar>
              </ButtonBase>
            );
          }}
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
    partitionId,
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
  const src = profile.profileImage?.url;
  const lingui = useLingui();

  const {
    value: isLightBoxOpen,
    setTrue: openLightbox,
    setFalse: closeLightBox
  } = useBoolean();
  const lightboxImages = useMemo(
    () => compact([profile.profileImage]),
    [profile.profileImage]
  );
  const canViewImage = lightboxImages.length > 0;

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
    <>
      {canViewImage && (
        <CdnImageLightbox
          images={lightboxImages}
          open={isLightBoxOpen}
          close={closeLightBox}
          index={0}
        />
      )}
      <Avatar
        alt={
          profile.displayName ??
          lingui.i18n.t({
            id: 'user-profile.profile-image.alt-text',
            message: 'Profile picture'
          })
        }
        src={src ?? undefined}
        onClick={() => {
          if (canViewImage) {
            openLightbox();
          }
        }}
        sx={[
          {
            width: USER_PROFILE_AVATAR_SIZE,
            height: USER_PROFILE_AVATAR_SIZE,
            border: (theme) =>
              `4px solid ${theme.palette.mode === 'dark' ? theme.palette.grey[500] : theme.palette.common.white}`
          },
          canViewImage && { cursor: 'pointer' }
        ]}
      />
    </>
  );
});

UserProfileAvatar.displayName = 'UserProfileAvatar';
