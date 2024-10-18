import { useResponsiveValues } from '@/hooks/use-responsive-values';
import { ImageFile } from '@/utils/compress-image';
import { Box, Stack } from '@mui/material';
import dynamic from 'next/dynamic';
import {
  ReactNode,
  useState,
  forwardRef,
  useImperativeHandle,
  useRef
} from 'react';
import { useBoolean } from 'usehooks-ts';
import { CdnImageUploadItem } from './cdn-image-upload-item';
import { ImageAddItem } from '../image-upload-list/image-add';
import { CdnImageItem } from './cdn-image-item';
import { useDeleteCdnImage } from '@/api/cdn/delete';
import { CdnImage } from '@/__generated__/API';
import { snackbarStore } from '@/stores/snackbar-store';
import { useLingui } from '@lingui/react';
import { Trans } from '@lingui/macro';

const ImageLightbox = dynamic(
  () => import('./cdn-image-lightbox').then((mod) => mod.CdnImageLightbox),
  { ssr: false }
);

export type CdnImageUploadListProps = {
  partitionId: string;
  value: CdnImage[];
  onChange?: (callback: (prevState: CdnImage[]) => CdnImage[]) => void;
  skipDelete?: boolean;
  maxFiles?: number;
  children?: ReactNode;
  preserveRatio?: boolean;
  itemWidth?: number | string;
  hideAdd?: boolean;
};

export type CdnImageUploadListRef = {
  addImage(): void;
};

export const CdnImageUploadList = forwardRef<
  CdnImageUploadListRef,
  CdnImageUploadListProps
>(
  (
    {
      partitionId,
      value,
      onChange,
      skipDelete,
      maxFiles,
      children,
      preserveRatio,
      itemWidth,
      hideAdd
    },
    ref
  ) => {
    const {
      value: isLightBoxOpen,
      setTrue: openLightbox,
      setFalse: closeLightBox
    } = useBoolean();
    // Lighbox image index
    const [imageIndex, setImageIndex] = useState(0);
    // Images being uploaded right now are maintained in the local state
    const [imageFiles, setImageFiles] = useState<ImageFile[]>([]);
    const cols = useResponsiveValues({
      mobile: 2,
      tablet: 4,
      desktop: 6
    });

    // Managing local image list state
    const handleAddImageFile = (newImages: ImageFile[]) => {
      setImageFiles((existingImages) => [...existingImages, ...newImages]);
    };

    const handleRemoveImageFile = (id: string) => {
      setImageFiles((existingImages) =>
        existingImages.filter((image) => image.id !== id)
      );
    };

    // Handling successful image upload
    const handleUpload = (imageId: string, uploadedImage: CdnImage) => {
      handleRemoveImageFile(imageId);
      onChange?.((existingUploadedImages) => [
        ...existingUploadedImages,
        uploadedImage
      ]);
    };

    const { mutateAsync: deleteCdnImage } = useDeleteCdnImage();

    const lingui = useLingui();
    // Handling deleting of uploaded images
    const handleRemove = async (uploadedImage: CdnImage) => {
      try {
        if (!skipDelete) {
          await deleteCdnImage({ id: uploadedImage.cdnId });
        }
        onChange?.((existingUploadedImages) =>
          existingUploadedImages.filter(
            (image) => image.cdnId !== uploadedImage.cdnId
          )
        );
      } catch {
        snackbarStore.set.create(
          'error',
          lingui.i18n.t({
            id: 'cdnImageUpload.remove-error',
            message: 'Could not remove image. Please try again'
          })
        );
      }
    };

    const addRef = useRef<HTMLButtonElement>(null);
    useImperativeHandle(ref, () => ({
      addImage: () => {
        addRef.current?.click();
      }
    }));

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
                <CdnImageItem
                  onClick={() => {
                    setImageIndex(index);
                    openLightbox();
                  }}
                  src={image.url}
                  key={image.cdnId}
                  {...(!readOnly && { onRemove: () => handleRemove(image) })}
                  width={itemWidth}
                  ratio={
                    preserveRatio
                      ? [image.width ?? 1, image.height ?? 1]
                      : undefined
                  }
                />
              ))}
              {imageFiles.map((imageFile) => (
                <CdnImageUploadItem
                  partitionId={partitionId}
                  key={imageFile.id}
                  imageFile={imageFile}
                  onUpload={handleUpload}
                  width={itemWidth}
                  onRemove={() => handleRemoveImageFile(imageFile.id)}
                  ratio={
                    preserveRatio
                      ? [imageFile.width ?? 1, imageFile.height ?? 1]
                      : undefined
                  }
                />
              ))}
            </Box>
            {value.length > 0 && isLightBoxOpen && (
              <ImageLightbox
                images={value}
                open={isLightBoxOpen}
                close={closeLightBox}
                index={imageIndex}
              />
            )}
          </>
        )}
        {(!readOnly || children) && (
          <Stack
            alignItems="center"
            justifyContent="space-between"
            display={hideAdd ? 'none' : 'flex'}
          >
            <div>
              {!readOnly && (
                <ImageAddItem
                  ref={addRef}
                  maxFiles={maxFiles}
                  multiple={maxFiles !== 1}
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
);

CdnImageUploadList.displayName = 'CdnImageUploadList';
