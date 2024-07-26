import Box, { BoxProps } from '@mui/material/Box';
import sanitize from 'sanitize-html';

export function RenderHTML({
  children,
  sx,
  ...props
}: Omit<BoxProps<'div'>, 'children'> & { children?: string | null }) {
  return (
    <Box
      component="div"
      {...props}
      sx={[{ wordBreak: 'break-word' }, ...(Array.isArray(sx) ? sx : [sx])]}
      dangerouslySetInnerHTML={{ __html: sanitize(children ?? '') }}
    />
  );
}
