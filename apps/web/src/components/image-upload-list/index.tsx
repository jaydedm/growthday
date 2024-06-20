import { ImageItem } from '@/components/image-upload-list/image-item';
import { ImageFile } from '@/utils/compress-image';
import { ImageList } from '@mui/material';
import { Dispatch, SetStateAction, useState } from 'react';
import { ImageAdd } from './image-add';
import { ImageUploadItem, UploadedImage } from './image-upload-item';
import { remove } from '@aws-amplify/storage';

export type ImageUploadListProps = {
  feature: string;
  value: UploadedImage[];
  access?: 'private' | 'protected';
  onChange?: Dispatch<SetStateAction<UploadedImage[]>>;
  skipDelete?: boolean;
};

export function ImageUploadList({
  feature,
  access,
  value,
  onChange,
  skipDelete,
}: ImageUploadListProps) {
  const [imageFiles, setImageFiles] = useState<ImageFile[]>([]);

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
      uploadedImage,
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

  return (
    <div>
      <ImageList sx={{ py: 0.5 }} variant="masonry" cols={8} gap={12}>
        {!readOnly && <ImageAdd onAdd={handleAddImageFile} />}
        {value?.map((image) => (
          <ImageItem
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
      </ImageList>
    </div>
  );
}
