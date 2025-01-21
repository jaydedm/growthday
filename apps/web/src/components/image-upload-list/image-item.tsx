import { S3Image } from '@/components/s3-image';
import CloseOutlined from '@mui/icons-material/CloseOutlined';
import ButtonBase from '@mui/material/ButtonBase';
import IconButton from '@mui/material/IconButton';
import { MouseEvent, ReactNode } from 'react';

export type ImageItemProps = {
  s3Key?: string;
  src?: string;
  onRemove?: () => void;
  children?: ReactNode;
  onClick?: (event: MouseEvent<HTMLButtonElement>) => void;
  ratio?: [number, number];
  enablePrivacy?: boolean;
};

const DEFAULT_HEIGHT = 80;

export function ImageItem({
  onRemove,
  children,
  src,
  s3Key,
  onClick,
  ratio = [1, 1],
  enablePrivacy
}: ImageItemProps) {
  return (
    <ButtonBase
      onClick={onClick}
      sx={{
        width: (DEFAULT_HEIGHT * ratio[0]) / ratio[1],
        height: DEFAULT_HEIGHT,
        overflow: 'hidden',
        borderRadius: 1,
        position: 'relative',
        boxShadow: 2
      }}
    >
      <S3Image
        {...(enablePrivacy && { ['data-dd-privacy']: 'mask' })}
        src={src}
        s3Key={s3Key}
        fill
      />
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
            top: 4,
            right: 4,
            zIndex: 1,
            p: 0.25,
            opacity: 0.9,
            backgroundColor: 'white',
            color: 'black',
            transition: ({ transitions }) =>
              transitions.create(['opacity', 'background-color']),
            '&:hover, &:focus': {
              backgroundColor: 'white',
              opacity: 1
            }
          }}
        >
          <CloseOutlined fontSize="inherit" />
        </IconButton>
      )}
    </ButtonBase>
  );
}
