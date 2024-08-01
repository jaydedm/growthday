import { ImageItem } from '@/components/image-upload-list/image-item';
import { useResponsiveValues } from '@/hooks/use-responsive-values';
import { ImageFile } from '@/utils/compress-image';
import { ImageList } from '@mui/material';
import dynamic from 'next/dynamic';
import { Dispatch, SetStateAction, useState } from 'react';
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
};

export function ImageUploadList({
  feature,
  access,
  value,
  onChange,
  skipDelete,
  maxFiles
}: ImageUploadListProps) {
  const {
    value: isLightBoxOpen,
    setTrue: openLightbox,
    setFalse: closeLightBox
  } = useBoolean();
  const [imageIndex, setImageIndex] = useState(0);
  const [imageFiles, setImageFiles] = useState<ImageFile[]>([]);
  const cols = useResponsiveValues({
    mobile: 3,
    tablet: 6,
    desktop: 10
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
    <div>
      <ImageList sx={{ py: 0.5 }} variant="masonry" cols={cols} gap={12}>
        {!readOnly && (
          <ImageAddItem
            maxFiles={maxFiles}
            currentFiles={currentFiles}
            onAdd={handleAddImageFile}
          />
        )}
        {value.map((image, index) => (
          <ImageItem
            onClick={() => {
              setImageIndex(index);
              openLightbox();
            }}
            s3Key={image.s3Key}
            key={image.s3Key}
            height={image.height}
            width={image.width}
            {...(!readOnly && { onRemove: () => handleRemove(image) })}
          />
        ))}
        {imageFiles.map((imageFile) => (
          <ImageUploadItem
            feature={feature}
            access={access}
            key={imageFile.id}
            imageFile={imageFile}
            onUpload={handleUpload}
            onRemove={() => handleRemoveImageFile(imageFile.id)}
          />
        ))}
        {value.length > 0 && isLightBoxOpen && (
          <ImageLightbox
            images={value}
            open={isLightBoxOpen}
            close={closeLightBox}
            index={imageIndex}
          />
        )}
      </ImageList>
    </div>
  );
}
