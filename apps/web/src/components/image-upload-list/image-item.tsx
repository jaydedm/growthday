import { AspectRatio } from '@/components/aspect-ratio';
import { getUrl } from '@aws-amplify/storage';
import { DeleteOutlined } from '@mui/icons-material';
import { iconButtonClasses, ImageListItem } from '@mui/material';
import IconButton from '@mui/material/IconButton';
import { styled } from '@mui/material/styles';
import { ReactNode, useEffect, useState } from 'react';

export type ImageItemProps = {
  s3Key?: string;
  src?: string;
  onRemove?: () => void;
  children?: ReactNode;

  width?: number | null;
  height?: number | null;
};

const StyledImage = styled('img')(({ theme }) => ({
  display: 'block',
  width: '100%',
}));

export function ImageItem({
  onRemove,
  children,
  src,
  s3Key,
  width,
  height,
}: ImageItemProps) {
  const [imgSrc, setImgSrc] = useState(src || '');

  useEffect(() => {
    if (s3Key) {
      (async () => {
        const { url } = await getUrl({ path: s3Key });
        setImgSrc(url.href);
      })();
    }
  }, [s3Key]);

  return (
    <ImageListItem
      sx={{
        overflow: 'hidden',
        borderRadius: 1,
        position: 'relative',
        boxShadow: 2,
        '&:hover, &:focus': {
          [`.${iconButtonClasses.root}`]: {
            opacity: 1,
          },
        },
      }}
    >
      {children}
      {onRemove && (
        <IconButton
          onClick={onRemove}
          size="small"
          sx={{
            position: 'absolute',
            top: 6,
            right: 6,
            zIndex: 1,
            opacity: 0,
            backgroundColor: 'error.light',
            color: 'error.contrastText',
            transition: ({ transitions }) => transitions.create('opacity'),
            '&:hover, &:focus': {
              backgroundColor: 'error.main',
            },
          }}
        >
          <DeleteOutlined fontSize="small" />
        </IconButton>
      )}
      <AspectRatio
        bgcolor="var(--slate-5)"
        {...(width && height ? { ratio: [width, height] } : {})}
      >
        <StyledImage src={imgSrc} alt="" />
      </AspectRatio>
    </ImageListItem>
  );
}
