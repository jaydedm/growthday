import { ImageItem } from '@/components/image-upload-list/image-item';
import { useResponsiveValues } from '@/hooks/use-responsive-values';
import { ImageFile } from '@/utils/compress-image';
import { Box, Stack } from '@mui/material';
import dynamic from 'next/dynamic';
import { ReactNode, useState } from 'react';
import { useBoolean } from 'usehooks-ts';
import { ImageAddItem } from './image-add';
import { ImageUploadItem, UploadedImage } from './image-upload-item';
import { remove } from '@aws-amplify/storage';

const ImageLightbox = dynamic(
  () => import('@/components/image-lightbox').then((mod) => mod.ImageLightbox),
  { ssr: false }
);

export type ImageUploadListProps = {
  feature: string;
  value: UploadedImage[];
  access?: 'private' | 'protected';
  onChange?: (
    callback: (prevState: UploadedImage[]) => UploadedImage[]
  ) => void;
  skipDelete?: boolean;
  maxFiles?: number;
  children?: ReactNode;
  addDisabled?: boolean;
  enablePrivacy?: boolean;
};

export function ImageUploadList({
  feature,
  access,
  value,
  onChange,
  skipDelete,
  maxFiles,
  children,
  addDisabled,
  enablePrivacy
}: ImageUploadListProps) {
  const {
    value: isLightBoxOpen,
    setTrue: openLightbox,
    setFalse: closeLightBox
  } = useBoolean();
  const [imageIndex, setImageIndex] = useState(0);
  const [imageFiles, setImageFiles] = useState<ImageFile[]>([]);
  const cols = useResponsiveValues({
    mobile: 2,
    tablet: 4,
    desktop: 6
  });

  const handleAddImageFile = (newImages: ImageFile[]) => {
    setImageFiles((existingImages) => [...existingImages, ...newImages]);
  };

  const handleRemoveImageFile = (id: string) => {
    setImageFiles((existingImages) =>
      existingImages.filter((image) => image.id !== id)
    );
  };

  const handleUpload = (imageId: string, uploadedImage: UploadedImage) => {
    handleRemoveImageFile(imageId);
    onChange?.((existingUploadedImages) => [
      ...existingUploadedImages,
      uploadedImage
    ]);
  };

  const handleRemove = async (uploadedImage: UploadedImage) => {
    if (!skipDelete) {
      void remove({ path: uploadedImage.s3Key });
    }
    onChange?.((existingUploadedImages) =>
      existingUploadedImages.filter(
        (image) => image.s3Key !== uploadedImage.s3Key
      )
    );
  };

  const readOnly = !onChange;

  if (readOnly && !value?.length) {
    return null;
  }

  const currentFiles = value.length + imageFiles.length;

  return (
    <>
      {(value.length > 0 || imageFiles.length > 0) && (
        <>
          <Box display="flex" gap={1.5} flexWrap="wrap">
            {value.map((image, index) => (
              <ImageItem
                enablePrivacy={enablePrivacy}
                onClick={() => {
                  setImageIndex(index);
                  openLightbox();
                }}
                s3Key={image.s3Key}
                key={image.s3Key}
                {...(!readOnly && { onRemove: () => handleRemove(image) })}
              />
            ))}
            {imageFiles.map((imageFile) => (
              <ImageUploadItem
                enablePrivacy={enablePrivacy}
                feature={feature}
                access={access}
                key={imageFile.id}
                imageFile={imageFile}
                onUpload={handleUpload}
                onRemove={() => handleRemoveImageFile(imageFile.id)}
              />
            ))}
          </Box>
          {value.length > 0 && isLightBoxOpen && (
            <ImageLightbox
              enablePrivacy={enablePrivacy}
              images={value}
              open={isLightBoxOpen}
              close={closeLightBox}
              index={imageIndex}
            />
          )}
        </>
      )}
      {(!readOnly || children) && (
        <Stack alignItems="center" justifyContent="space-between">
          <div>
            {!readOnly && (
              <ImageAddItem
                disabled={addDisabled}
                maxFiles={maxFiles}
                currentFiles={currentFiles}
                onAdd={handleAddImageFile}
              />
            )}
          </div>
          {children}
        </Stack>
      )}
    </>
  );
}
