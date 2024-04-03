import Typography, { TypographyProps } from '@mui/material/Typography';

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
      sx={{
        ...props.sx,
        display: '-webkit-box',
        overflow: 'hidden',
        textOverflow: 'ellipsis',
        wordBreak: 'break-word',
        WebkitBoxOrient: 'vertical',
        WebkitLineClamp: rows,
      }}
    />
  );
}
