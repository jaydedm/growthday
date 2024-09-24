import { Controller } from 'react-hook-form-mui';
import {
  Box,
  Button,
  FormControl,
  FormHelperText,
  InputLabel,
  Typography
} from '@mui/material';
import {
  UploadResizeImage,
  UploadResizeImageProps
} from '@/components/image-resize/upload-resize-image';
import { Trans } from '@lingui/macro';
import { AddPhotoAlternateOutlined } from '@mui/icons-material';
import { ImageItem } from '@/components/image-upload-list/image-item';
import { ImageFile } from '@/utils/compress-image';
import { useBoolean } from 'usehooks-ts';
import { Lightbox } from 'yet-another-react-lightbox';
import { Fullscreen } from 'yet-another-react-lightbox/plugins';
import 'yet-another-react-lightbox/styles.css';

export type ImageAddElementProps = {
  name: string;
  uploadResizeImageProps?: Omit<UploadResizeImageProps, 'children'>;
  label?: string;
  helperText?: string;
};

export function ImageAddElement({
  name,
  uploadResizeImageProps = { aspectRatio: 1, cropShape: 'rect' },
  label,
  helperText
}: ImageAddElementProps) {
  const {
    value: isLightBoxOpen,
    setTrue: openLightbox,
    setFalse: closeLightBox
  } = useBoolean();

  return (
    <Controller
      name={name}
      render={({ field, fieldState }) => {
        const image = field.value as ImageFile | null;

        const error = fieldState.error?.message;
        const helperTextContent = error || helperText;
        return (
          <FormControl error={Boolean(error)} sx={{ pt: label ? 1.5 : 0 }}>
            {label && <InputLabel shrink={true}>{label}</InputLabel>}
            {image ? (
              <>
                <Lightbox
                  controller={{
                    closeOnPullDown: true,
                    closeOnBackdropClick: true,
                    aria: true
                  }}
                  carousel={{
                    imageProps: {
                      style: {
                        borderRadius: 6
                      }
                    },
                    finite: true
                  }}
                  plugins={[Fullscreen]}
                  slides={[
                    {
                      src: image.url,
                      height: image.height,
                      width: image.width
                    }
                  ]}
                  open={isLightBoxOpen}
                  close={closeLightBox}
                  index={0}
                />
                <ImageItem
                  height={image.height}
                  width={image.width}
                  src={image.url}
                  onRemove={() => field.onChange(null)}
                  onClick={openLightbox}
                />
              </>
            ) : (
              <UploadResizeImage
                onImageSelected={field.onChange}
                {...uploadResizeImageProps}
              >
                {(getRootProps) => {
                  const { isDragActive, ...buttonProps } = getRootProps();

                  return (
                    <Button
                      {...buttonProps}
                      color={isDragActive ? 'primary' : 'inherit'}
                      variant="text"
                      sx={{
                        color: isDragActive ? 'primary.main' : 'text.secondary',
                        borderRadius: 1,
                        borderWidth: 1,
                        borderColor: isDragActive ? 'primary.main' : 'divider',
                        borderStyle: isDragActive ? 'dashed' : 'solid',
                        height: 100
                      }}
                      startIcon={
                        <AddPhotoAlternateOutlined sx={{ color: 'inherit' }} />
                      }
                    >
                      <Trans id="image-upload.placeholder">
                        Drag and drop, or&nbsp;
                        <Typography
                          component="span"
                          variant="inherit"
                          color="inherit"
                          sx={{ textDecoration: 'underline' }}
                        >
                          browse
                        </Typography>
                      </Trans>
                    </Button>
                  );
                }}
              </UploadResizeImage>
            )}
            {helperTextContent && (
              <FormHelperText>{helperTextContent}</FormHelperText>
            )}
          </FormControl>
        );
      }}
    />
  );
}
