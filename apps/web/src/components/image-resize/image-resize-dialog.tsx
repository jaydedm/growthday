import React, { useState } from 'react';
import Cropper, { Area, CropperProps } from 'react-easy-crop';
import {
  Dialog,
  DialogActions,
  DialogContent,
  Button,
  Slider,
  Typography,
  Box
} from '@mui/material';
import ZoomInIcon from '@mui/icons-material/ZoomIn';
import RotateRightIcon from '@mui/icons-material/RotateRight';
import { compressImage, ImageFile } from '@/utils/compress-image';
import useStableCallback from '@/hooks/use-stable-callback';
import { Trans } from '@lingui/macro';
import getResizedImageCanvas from '@/utils/resize-image';
import { snackbarStore } from '@/stores/snackbar-store';
import { useLingui } from '@lingui/react';
import LoadingButton from '@mui/lab/LoadingButton';

export type ImageResizeDialogContentProps = Omit<
  ImageResizeDialogProps,
  'open'
>;

/**
 * Content of the image resize dialog
 * @param onClose - Handling close
 * @param image - Image selected for editing
 * @param onConfirm - Handling confirm after resizing image
 * @param cropShape - Shape of crop area
 * @param aspectRatio - Aspect ratio for cropping
 */
export function ImageResizeDialogContent({
  onClose,
  image,
  onConfirm,
  cropShape,
  aspectRatio
}: ImageResizeDialogContentProps) {
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [rotation, setRotation] = useState(0);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState<Area | null>(null);
  const [loading, setLoading] = useState(false);

  const handleCropComplete: CropperProps['onCropComplete'] = useStableCallback(
    (_, croppedAreaPixels) => {
      setCroppedAreaPixels(croppedAreaPixels);
    }
  );

  const lingui = useLingui();
  const handleConfirm = useStableCallback(async () => {
    if (!image) {
      return;
    }

    try {
      snackbarStore.set.close();
      setLoading(true);
      if (!croppedAreaPixels) {
        onConfirm(image);
      } else {
        const croppedCanvas = await getResizedImageCanvas(
          image.url,
          croppedAreaPixels,
          rotation
        );

        const blob = await new Promise<Blob>((resolve) => {
          croppedCanvas.toBlob((blob) => {
            if (blob) {
              resolve(blob);
            } else {
              throw new Error('Could not create blob');
            }
          }, image.file.type);
        });

        const file = new File([blob], image.file.name, {
          type: image.file.type
        });

        const compressedImage = await compressImage(file);
        onConfirm(compressedImage);
      }
    } catch (e) {
      snackbarStore.set.create(
        'error',
        lingui.i18n.t(`error.something-went-wrong`)
      );
    } finally {
      setLoading(false);
    }
  });

  return (
    <>
      <DialogContent>
        <Box sx={{ position: 'relative', height: 400 }}>
          <Cropper
            restrictPosition={true}
            image={image?.url}
            cropShape={cropShape}
            crop={crop}
            zoom={zoom}
            rotation={rotation}
            aspect={aspectRatio}
            onCropChange={setCrop}
            onZoomChange={setZoom}
            onRotationChange={setRotation}
            onCropComplete={handleCropComplete}
          />
        </Box>
        <Box sx={{ mt: 2 }}>
          <Typography gutterBottom>
            <ZoomInIcon /> <Trans id={'image-resize-dialog.zoom'}>Zoom</Trans>
          </Typography>
          <Slider
            size={'small'}
            value={zoom}
            min={1}
            max={3}
            step={0.1}
            aria-label={lingui.i18n.t('image-resize-dialog.zoom')}
            onChange={(_, zoom) => setZoom(zoom as number)}
          />
          <Typography gutterBottom>
            <RotateRightIcon />{' '}
            <Trans id={'image-resize-dialog.rotate'}>Rotate</Trans>
          </Typography>
          <Slider
            size={'small'}
            value={rotation}
            min={0}
            max={360}
            step={1}
            aria-label={lingui.i18n.t('image-resize-dialog.rotate')}
            onChange={(_, rotation) => setRotation(rotation as number)}
          />
        </Box>
      </DialogContent>
      <DialogActions>
        <Button variant={'text'} color={'inherit'} onClick={onClose}>
          <Trans id={'image-resize-dialog.cancel'}>Cancel</Trans>
        </Button>
        <LoadingButton loading={loading} onClick={handleConfirm}>
          <Trans id={'image-resize-dialog.confirm'}>Confirm</Trans>
        </LoadingButton>
      </DialogActions>
    </>
  );
}

export type ImageResizeDialogProps = {
  open: boolean;
  onClose: () => void;
  image: ImageFile | null;
  onConfirm: (resizedImage: ImageFile) => void;
  aspectRatio: number;
} & Pick<CropperProps, 'cropShape'>;

/**
 * Dialog to crop, rotate and resize the image
 */
export function ImageResizeDialog({
  open,
  onClose,
  cropShape,
  ...props
}: ImageResizeDialogProps) {
  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <ImageResizeDialogContent
        {...props}
        onClose={onClose}
        cropShape={cropShape}
      />
    </Dialog>
  );
}
