import {
  ImageAdd,
  ImageAddProps
} from '@/components/image-upload-list/image-add';
import { PropsWithChildren, useState } from 'react';
import useStableCallback from '@/hooks/use-stable-callback';
import { ImageFile } from '@/utils/compress-image';
import {
  ImageResizeDialog,
  ImageResizeDialogProps
} from '@/components/image-resize/image-resize-dialog';
import { ButtonProps } from '@mui/material';
import ButtonBase from '@mui/material/ButtonBase';

export type UploadResizeImageProps = {
  onImageSelected?(image: ImageFile): void;
  buttonStyles?: ButtonProps['sx'];
} & Pick<ImageAddProps, 'children'> &
  Pick<ImageResizeDialogProps, 'aspectRatio' | 'cropShape'>;

/**
 * Component to add image upload along with resize
 * @param children - Render prop with a trigger function to start upload flow
 * @param onImageSelected - Handling image selection
 * @param aspectRatio - ratio for cropping the image
 * @param cropShape - Shape of crop area
 * @constructor
 */
export function UploadResizeImage({
  children,
  onImageSelected,
  aspectRatio,
  cropShape
}: UploadResizeImageProps) {
  const [imageToResize, setImageToResize] = useState<ImageFile | null>(null);

  const handleAddImage: ImageAddProps['onAdd'] = useStableCallback(
    ([image]) => {
      setImageToResize(image ?? null);
    }
  );

  const handleCropResizeModalClose = useStableCallback(() => {
    setImageToResize(null);
  });

  const handleCropResizeModalConfirm = useStableCallback(
    async (resizedImage: ImageFile) => {
      onImageSelected?.(resizedImage);
      setImageToResize(null);
    }
  );

  return (
    <>
      <ImageResizeDialog
        open={!!imageToResize}
        image={imageToResize}
        onConfirm={handleCropResizeModalConfirm}
        onClose={handleCropResizeModalClose}
        aspectRatio={aspectRatio}
        cropShape={cropShape}
      />
      <ImageAdd onAdd={handleAddImage} multiple={false}>
        {children}
      </ImageAdd>
    </>
  );
}
