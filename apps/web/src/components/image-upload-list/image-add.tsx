import { snackbarStore } from '@/stores/snackbar-store';
import { ImageFile, compressImage } from '@/utils/compress-image';
import { Trans } from '@lingui/macro';
import { useLingui } from '@lingui/react';
import { AddPhotoAlternateOutlined } from '@mui/icons-material';
import { Tooltip, Link, Typography, Box } from '@mui/material';
import Button from '@mui/material/Button';
import isNumber from 'lodash-es/isNumber';
import { forwardRef, ReactNode, useCallback } from 'react';
import {
  DropzoneState,
  ErrorCode,
  FileRejection,
  useDropzone
} from 'react-dropzone';

export type ImageAddProps = {
  currentFiles?: number;
  maxFiles?: number;
  onAdd?: (images: ImageFile[]) => void;
  multiple?: boolean;
  children(getRootProps: DropzoneState['getRootProps']): ReactNode;
};

export function ImageAdd({
  currentFiles,
  maxFiles,
  onAdd,
  children,
  multiple = true
}: ImageAddProps) {
  const { i18n } = useLingui();

  const remainingFiles =
    isNumber(maxFiles) && isNumber(currentFiles)
      ? Math.max(0, maxFiles - currentFiles)
      : undefined;

  const disabled = isNumber(remainingFiles) && remainingFiles === 0;

  const onDrop = async (
    acceptedFiles: File[],
    fileRejections: FileRejection[]
  ) => {
    if (!disabled) {
      const rejectedFiles = fileRejections
        .filter(
          (rejection) => rejection.errors[0].code === ErrorCode.TooManyFiles
        )
        .map((rejection) => rejection.file);

      let files = [...acceptedFiles, ...rejectedFiles];

      if (isNumber(remainingFiles) && files.length > remainingFiles) {
        files = files.slice(0, remainingFiles);
        snackbarStore.set.create(
          'warning',
          i18n.t({
            id: 'image-upload.max-limit',
            message: 'You can only upload a total of {maxFiles} images',
            values: { maxFiles }
          })
        );
      }

      if (files.length) {
        const images = await Promise.all(
          files.map((image) => compressImage(image))
        );
        onAdd?.(images);
      }
    }
  };

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    multiple,
    disabled,
    maxFiles: remainingFiles,
    accept: {
      'image/jpeg': [],
      'image/png': [],
      'image/webp': []
    },
    onDrop
  });

  const getChildrenProps = useCallback(() => {
    return getRootProps({
      disabled,
      isDragActive
    }) as any;
  }, [disabled, isDragActive, getRootProps]);

  return (
    <>
      <input {...getInputProps()} />
      {children(getChildrenProps)}
    </>
  );
}

export type ImageAddItemProps = Omit<ImageAddProps, 'children'> & {
  disabled?: boolean;
};
export const ImageAddItem = forwardRef<HTMLButtonElement, ImageAddItemProps>(
  ({ disabled, ...props }, ref) => {
    const { i18n } = useLingui();
    return (
      <ImageAdd {...props}>
        {(getRootProps) => {
          const { isDragActive, ...buttonProps } = getRootProps();
          return (
            <Tooltip
              title={
                buttonProps.disabled &&
                i18n.t({
                  id: 'image-upload.max-limit',
                  message: 'You can only upload a total of {maxFiles} images',
                  values: { maxFiles: props.maxFiles }
                })
              }
            >
              <Box>
                <Button
                  {...buttonProps}
                  disabled={buttonProps.disabled || disabled}
                  ref={(instance) => {
                    // Combine refs - external and drag ref
                    if (typeof ref === 'function') {
                      ref(instance);
                    } else if (ref) {
                      ref.current = instance;
                    }

                    if (typeof buttonProps.ref === 'function') {
                      buttonProps.ref(instance);
                    } else if (buttonProps.ref) {
                      buttonProps.ref.current = instance;
                    }
                  }}
                  color={isDragActive ? 'primary' : 'inherit'}
                  variant="text"
                  fullWidth
                  sx={{
                    color: isDragActive ? 'primary.main' : 'text.secondary',
                    borderRadius: 1,
                    height: '100%',
                    px: 2,
                    py: 1.5
                  }}
                  startIcon={
                    <AddPhotoAlternateOutlined sx={{ color: 'inherit' }} />
                  }
                >
                  <Trans id="image-upload.placeholder">
                    Drop your image here, or Browse
                  </Trans>
                </Button>
              </Box>
            </Tooltip>
          );
        }}
      </ImageAdd>
    );
  }
);

ImageAddItem.displayName = 'ImageAddItem';
