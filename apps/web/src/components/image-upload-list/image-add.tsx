import { compressImage, ImageFile } from '@/utils/compress-image';
import { AddPhotoAlternateOutlined } from '@mui/icons-material';
import { ButtonProps, ImageListItem } from '@mui/material';
import Button from '@mui/material/Button';
import { styled } from '@mui/material/styles';
import { ChangeEvent, PropsWithChildren, ReactNode, useRef } from 'react';

const StyledInput = styled('input')({
  display: 'none'
});

export type ImageAddProps = {
  onAdd?: (images: ImageFile[]) => void;
  multiple?: boolean;
  children(props: ImageAddRenderProps): ReactNode;
};

export type ImageAddRenderProps = {
  upload(): void;
};

export function ImageAdd({ onAdd, children, multiple = true }: ImageAddProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  const handleImagesSelect = async (event: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files ?? []);
    const images = await Promise.all(
      files.map((image) => compressImage(image))
    );
    onAdd?.(images);
    event.target.value = '';
  };

  const renderedChildren = children({
    upload: () => inputRef.current?.click()
  });

  return (
    <>
      <StyledInput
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
  return (
    <ImageListItem>
      <ImageAdd {...props}>
        {({ upload }) => (
          <Button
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
        )}
      </ImageAdd>
    </ImageListItem>
  );
}
