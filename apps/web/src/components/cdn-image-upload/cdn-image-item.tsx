import CloseOutlined from '@mui/icons-material/CloseOutlined';
import ButtonBase from '@mui/material/ButtonBase';
import IconButton from '@mui/material/IconButton';
import { MouseEvent, ReactNode } from 'react';
import Image from 'next/image';

export type CdnImageItemProps = {
  src: string;
  onRemove?: () => void;
  children?: ReactNode;
  onClick?: (event: MouseEvent<HTMLButtonElement>) => void;
  ratio?: [number, number];
  width?: number | string;
};

const DEFAULT_WIDTH = '100%';

export function CdnImageItem({
  onRemove,
  children,
  src,
  onClick,
  ratio = [1, 1],
  width = DEFAULT_WIDTH
}: CdnImageItemProps) {
  return (
    <ButtonBase
      onClick={onClick}
      sx={{
        aspectRatio: ratio[1] === 0 ? 1 : ratio[0] / ratio[1],
        width,
        overflow: 'hidden',
        borderRadius: 1,
        position: 'relative',
        boxShadow: 2
      }}
    >
      <Image src={src} alt="" fill />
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
