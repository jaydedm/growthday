import Typography, { TypographyProps } from '@mui/material/Typography';
import { RefObject } from 'react';

export type TypographyEllipsisProps = TypographyProps & {
  rows?: number;
};

export function TypographyEllipsis({
  rows = 1,
  ...props
}: TypographyEllipsisProps) {
  return (
    <Typography
      {...props}
      ref={props?.ref as RefObject<HTMLDivElement> | null | undefined}
      component="div"
      sx={{
        ...props.sx,
        display: '-webkit-box',
        overflow: 'hidden',
        textOverflow: 'ellipsis',
        wordBreak: 'break-word',
        WebkitBoxOrient: 'vertical',
        WebkitLineClamp: rows
      }}
    />
  );
}
