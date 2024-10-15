import { Controller } from 'react-hook-form-mui';
import {
  Backdrop,
  Box,
  Button,
  FormControl,
  FormHelperText,
  InputLabel,
  LinearProgress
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
  isUploading?: boolean;
};

export function ImageAddElement({
  name,
  uploadResizeImageProps = { aspectRatio: 1, cropShape: 'rect' },
  label,
  helperText,
  isUploading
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
                <Box position={'relative'}>
                  <ImageItem
                    ratio={[16, 9]}
                    src={image.url}
                    onRemove={
                      !isUploading ? () => field.onChange(null) : undefined
                    }
                    onClick={openLightbox}
                  >
                    <Backdrop
                      open={!!isUploading}
                      sx={{
                        position: 'absolute',
                        top: 0,
                        left: 0,
                        right: 0,
                        bottom: 0,
                        zIndex: 2,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        px: 2
                      }}
                    >
                      <LinearProgress
                        variant="indeterminate"
                        sx={{ flex: 1 }}
                      />
                    </Backdrop>
                  </ImageItem>
                </Box>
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
