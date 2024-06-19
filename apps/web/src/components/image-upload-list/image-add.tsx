import { compressImage, ImageFile } from '@/utils/compress-image';
import { AddPhotoAlternateOutlined } from '@mui/icons-material';
import { ImageListItem } from '@mui/material';
import Button from '@mui/material/Button';
import { styled } from '@mui/material/styles';
import { ChangeEvent, useRef } from 'react';

const StyledInput = styled('input')({
  display: 'none',
});

export type ImageAddProps = {
  onAdd?: (images: ImageFile[]) => void;
};

export function ImageAdd({ onAdd }: ImageAddProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  const handleImagesSelect = async (event: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files ?? []);
    const images = await Promise.all(
      files.map((image) => compressImage(image))
    );
    onAdd?.(images);
    event.target.value = '';
  };

  return (
    <>
      <StyledInput
        multiple
        onChange={handleImagesSelect}
        type="file"
        accept="image/jpeg, image/png, image/webp"
        ref={inputRef}
      />

      <ImageListItem>
        <Button
          onClick={() => inputRef.current?.click()}
          variant="outlined"
          color="inherit"
          sx={{
            borderRadius: 1,
            borderColor: 'divider',
            width: '100%',
            height: 60,
          }}
        >
          <AddPhotoAlternateOutlined
            sx={{ color: 'text.secondary' }}
            fontSize="medium"
          />
        </Button>
      </ImageListItem>
    </>
  );
}
