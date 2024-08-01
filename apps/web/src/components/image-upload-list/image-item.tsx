import { AspectRatio } from '@/components/aspect-ratio';
import { S3Image } from '@/components/s3-image';
import { DeleteOutlined } from '@mui/icons-material';
import { iconButtonClasses, ImageListItem } from '@mui/material';
import IconButton from '@mui/material/IconButton';
import { MouseEvent, ReactNode } from 'react';

export type ImageItemProps = {
  s3Key?: string;
  src?: string;
  onRemove?: () => void;
  children?: ReactNode;
  onClick?: (event: MouseEvent<HTMLLIElement>) => void;

  width?: number | null;
  height?: number | null;
};

export function ImageItem({
  onRemove,
  children,
  src,
  s3Key,
  width,
  height,
  onClick
}: ImageItemProps) {
  return (
    <ImageListItem
      onClick={onClick}
      sx={{
        overflow: 'hidden',
        borderRadius: 1,
        position: 'relative',
        boxShadow: 2,
        '&:hover, &:focus': {
          [`.${iconButtonClasses.root}`]: {
            opacity: 1
          }
        }
      }}
    >
      <AspectRatio
        bgcolor="var(--slate-5)"
        {...(width && height ? { ratio: [width, height] } : {})}
      >
        <S3Image src={src} s3Key={s3Key} fill />
      </AspectRatio>
      {children}
      {onRemove && (
        <IconButton
          onClick={(event) => {
            event.stopPropagation();
            onRemove?.();
          }}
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
              backgroundColor: 'error.main'
            }
          }}
        >
          <DeleteOutlined fontSize="small" />
        </IconButton>
      )}
    </ImageListItem>
  );
}
