import { snackbarStore } from '@/stores/snackbar-store';
import { compressImage, ImageFile } from '@/utils/compress-image';
import { useLingui } from '@lingui/react';
import { AddPhotoAlternateOutlined } from '@mui/icons-material';
import { ImageListItem, Tooltip } from '@mui/material';
import Button from '@mui/material/Button';
import { styled } from '@mui/material/styles';
import { ChangeEvent, ReactNode, useRef } from 'react';

const StyledInput = styled('input')({
  display: 'none'
});

export type ImageAddProps = {
  currentFiles?: number;
  maxFiles?: number;
  onAdd?: (images: ImageFile[]) => void;
  multiple?: boolean;
  children(props: ImageAddRenderProps): ReactNode;
};

export type ImageAddRenderProps = {
  upload(): void;
};

export function ImageAdd({
  currentFiles,
  maxFiles,
  onAdd,
  children,
  multiple = true
}: ImageAddProps) {
  const { i18n } = useLingui();
  const inputRef = useRef<HTMLInputElement>(null);

  const remainingFiles = maxFiles && currentFiles && maxFiles - currentFiles;
  const disabled = typeof remainingFiles === 'number' && remainingFiles <= 0;

  const handleImagesSelect = async (event: ChangeEvent<HTMLInputElement>) => {
    if (!disabled) {
      let files = Array.from(event.target.files ?? []);
      if (typeof remainingFiles === 'number') {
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
      const images = await Promise.all(
        files.map((image) => compressImage(image))
      );
      onAdd?.(images);
      event.target.value = '';
    }
  };

  const renderedChildren = children({
    upload: () => !disabled && inputRef.current?.click()
  });

  return (
    <>
      <StyledInput
        disabled={disabled}
        multiple={multiple}
        onChange={handleImagesSelect}
        type="file"
        accept="image/jpeg, image/png, image/webp"
        ref={inputRef}
      />

      {renderedChildren}
    </>
  );
}

export function ImageAddItem(props: Omit<ImageAddProps, 'children'>) {
  const { i18n } = useLingui();
  const disabled = !!(
    props.maxFiles &&
    props.currentFiles &&
    props.maxFiles - props.currentFiles <= 0
  );
  return (
    <ImageListItem>
      <ImageAdd {...props}>
        {({ upload }) => (
          <Tooltip
            title={
              disabled &&
              i18n.t({
                id: 'image-upload.max-limit',
                message: 'You can only upload a total of {maxFiles} images',
                values: { maxFiles: props.maxFiles }
              })
            }
          >
            <div>
              <Button
                disabled={disabled}
                onClick={upload}
                variant="outlined"
                color="inherit"
                fullWidth
                sx={{
                  borderRadius: 1,
                  borderColor: 'divider',
                  height: 60
                }}
              >
                <AddPhotoAlternateOutlined
                  sx={{ color: 'text.secondary' }}
                  fontSize="medium"
                />
              </Button>
            </div>
          </Tooltip>
        )}
      </ImageAdd>
    </ImageListItem>
  );
}
