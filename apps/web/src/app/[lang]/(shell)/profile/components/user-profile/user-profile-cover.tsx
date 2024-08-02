import { UserProfileProps } from '@/app/[lang]/(shell)/profile/components/user-profile/user-profile-card';
import profileCoverImage from '@/assets/images/profile-cover-empty-state.webp';
import Image from 'next/image';
import {
  forwardRef,
  useImperativeHandle,
  useMemo,
  useRef,
  useState
} from 'react';
import { useS3Images } from '@/hooks/use-s3-images';
import { bindDialog, usePopupState } from 'material-ui-popup-state/hooks';
import useStableCallback from '@/hooks/use-stable-callback';
import Dialog, { DialogProps } from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import { Trans } from '@lingui/macro';
import {
  Box,
  DialogContent,
  IconButton,
  ListItemIcon,
  MenuItem
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import {
  UploadResizeImage,
  UploadResizeImageProps
} from '@/components/image-resize/upload-resize-image';
import UploadIcon from '@mui/icons-material/UploadOutlined';
import ListItemText from '@mui/material/ListItemText';
import DeleteIcon from '@mui/icons-material/DeleteOutlined';
import { remove } from '@aws-amplify/storage';
import { useUpdateUserProfile } from '@/app/[lang]/(shell)/profile/api/user-profile/update';
import { ImageFile } from '@/utils/compress-image';
import {
  ImageUpload,
  ImageUploadProps
} from '@/components/image-upload-list/image-upload-item';
import Backdrop from '@mui/material/Backdrop';
import CircularProgress from '@mui/material/CircularProgress';
import { snackbarStore } from '@/stores/snackbar-store';
import { useLingui } from '@lingui/react';
import Button from '@mui/material/Button';

export type UserProfileCoverImageProps = {
  coverHref: string | null | undefined;
} & Pick<UserProfileProps, 'profile'>;

/**
 * Component to display profile cover or fallback if not present
 * @param profile - User profile
 * @param coverHref - URL of cover image
 */
export function UserProfileCoverImage({
  profile,
  coverHref
}: UserProfileCoverImageProps) {
  const lingui = useLingui();

  if (profile.cover?.s3Key) {
    return (
      <>
        {coverHref ? (
          <Image
            src={coverHref}
            alt={lingui.i18n.t({
              id: 'user-profile.cover-image.alt',
              message: 'Cover Image'
            })}
            // LCP
            priority
            fill
            style={{ objectFit: 'cover' }}
          />
        ) : null}
      </>
    );
  } else {
    return (
      <Image
        src={profileCoverImage}
        alt={lingui.i18n.t({
          id: 'user-profile.cover-image.alt',
          message: 'Cover Image'
        })}
        // LCP
        priority
        fill
        style={{ filter: 'grayscale(1)', opacity: 0.3, objectFit: 'cover' }}
      />
    );
  }
}

type UserProfileEditCoverDialogContentProps = Pick<
  UserProfileEditCoverDialogProps,
  'profile' | 'closeDialog' | 'onImageSelected'
>;

/**
 * Menu for editing cover image
 * @param closeDialog - Close dialog
 * @param onImageSelected - Callback invoked for image post selection and resize
 * @param profile - User profile
 */
function UserProfileEditCoverDialogContent({
  closeDialog,
  onImageSelected,
  profile
}: UserProfileEditCoverDialogContentProps) {
  const cover = profile.cover;
  // On selecting a new image
  const handleImageSelected: UploadResizeImageProps['onImageSelected'] =
    useStableCallback(async (...args) => {
      const s3Key = cover?.s3Key;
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
    if (cover?.s3Key) {
      updateUserProfile({
        cover: null
      });
      try {
        await remove({ path: cover.s3Key });
      } catch {
        // Fail silently
      }
    }
  });

  return (
    <>
      <DialogTitle>
        <Trans id="user-profile.cover-picture.edit-title">
          Edit Cover Photo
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
          cropShape={'rect'}
          onImageSelected={handleImageSelected}
          aspectRatio={4}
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

type UserProfileEditCoverDialogProps = DialogProps &
  Pick<UserProfileCoverProps, 'profile'> & {
    closeDialog(): void;
    onImageSelected?: UploadResizeImageProps['onImageSelected'];
  };

function UserProfileEditCoverDialog({
  profile,
  closeDialog,
  onImageSelected,
  ...rest
}: UserProfileEditCoverDialogProps) {
  return (
    <Dialog maxWidth={'xs'} fullWidth {...rest}>
      <UserProfileEditCoverDialogContent
        profile={profile}
        closeDialog={closeDialog}
        onImageSelected={onImageSelected}
      />
    </Dialog>
  );
}

type UserProfileEditCoverProps = Pick<
  UserProfileCoverImageProps,
  'coverHref' | 'profile'
>;
/**
 * Component to edit cover image
 * @param profile - User profile
 * @param coverHref - url of cover image
 * @param ref - externally edit cover
 */
const UserProfileEditCover = forwardRef<
  UserProfileCoverRef,
  UserProfileEditCoverProps
>(({ profile, coverHref }, ref) => {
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

  const editDialog = usePopupState({ variant: 'dialog' });

  const handleOpen = useStableCallback(() => {
    editDialog.open();
  });

  const handleClose = useStableCallback(() => {
    editDialog.close();
  });

  const uploadButton = useRef<HTMLButtonElement | null>(null);

  useImperativeHandle(
    ref,
    () => ({
      edit() {
        if (profile.cover?.s3Key) {
          handleOpen();
        } else if (!selectedImage) {
          uploadButton.current?.click();
        }
      }
    }),
    [handleOpen, profile.cover?.s3Key, selectedImage]
  );

  const lingui = useLingui();

  // Reset state if upload fails
  const onUploadError = useStableCallback(() => {
    snackbarStore.set.create(
      'error',
      lingui.i18n.t({
        id: 'user-profile.cover-image.upload-error',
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
          cover: {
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

  const cover = useMemo(() => {
    if (selectedImage) {
      return (
        <ImageUpload
          feature={'profile'}
          imageFile={selectedImage}
          onUpload={onUpload}
          onUploadError={onUploadError}
          access={'protected'}
        >
          {({ progress }) => (
            <Box position={'relative'} width={'100%'} height={'100%'}>
              {/*Backdrop is always black*/}
              <Backdrop
                open={true}
                sx={{
                  position: 'absolute',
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
              <Image
                src={selectedImage.url}
                alt={lingui.i18n.t({
                  id: 'user-profile.cover-image.alt',
                  message: 'Cover Image'
                })}
                // LCP
                priority
                fill
                style={{ objectFit: 'cover' }}
              />
            </Box>
          )}
        </ImageUpload>
      );
    } else if (profile.cover?.s3Key) {
      return (
        <>
          <UserProfileEditCoverDialog
            {...bindDialog(editDialog)}
            closeDialog={handleClose}
            profile={profile}
            onImageSelected={handleImageSelected}
          />
          <UserProfileCoverImage coverHref={coverHref} profile={profile} />
        </>
      );
    } else {
      return (
        <UploadResizeImage
          cropShape={'rect'}
          aspectRatio={USER_PROFILE_COVER_ASPECT_RATIO}
          onImageSelected={handleImageSelected}
        >
          {(getRootProps) => (
            <>
              <Button
                {...(getRootProps() as any)}
                ref={uploadButton}
                sx={{ display: 'none' }}
              >
                <Trans id={'user-profile.cover-image.hidden-upload'}>
                  Upload Image
                </Trans>
              </Button>
              <UserProfileCoverImage coverHref={coverHref} profile={profile} />
            </>
          )}
        </UploadResizeImage>
      );
    }
  }, [
    coverHref,
    editDialog,
    handleClose,
    handleImageSelected,
    lingui.i18n,
    onUpload,
    onUploadError,
    profile,
    selectedImage
  ]);

  return <>{cover}</>;
});

UserProfileEditCover.displayName = 'UserProfileEditCover';

export type UserProfileCoverProps = Pick<
  UserProfileProps,
  'profile' | 'isOwner'
>;

export type UserProfileCoverRef = {
  edit(): void;
};

export const USER_PROFILE_COVER_ASPECT_RATIO = 4;
/**
 * Component to show and edit user profile cover
 * @param profile - User profile
 * @param isOwner - allow editing cover
 * @param ref - externally edit cover
 */
export const UserProfileCover = forwardRef<
  UserProfileCoverRef,
  UserProfileCoverProps
>(({ profile, isOwner }, ref) => {
  const [{ data: image }] = useS3Images(profile.cover?.s3Key);
  const src = image?.url.href;

  if (isOwner) {
    return <UserProfileEditCover coverHref={src} profile={profile} ref={ref} />;
  }

  return <UserProfileCoverImage coverHref={src} profile={profile} />;
});

UserProfileCover.displayName = 'UserProfileCover';
