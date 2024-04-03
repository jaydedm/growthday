'use client';

import { BoxProps } from '@mui/material';
import Box from '@mui/material/Box';
import { MuiMarkdown, MuiMarkdownProps } from 'mui-markdown';

export function Markdown({
  hideLineNumbers,
  children,
  prismTheme,
  codeWrapperStyles,
  Highlight,
  themes,
  options,
  ...boxProps
}: Omit<MuiMarkdownProps, 'overrides'> &
  BoxProps & { children?: string | null }) {
  return (
    <Box
      {...boxProps}
      sx={{
        'p,h1,h2,h3,h4,h5,h6': { mb: 2 },
        hr: { my: 2 },
        ...boxProps.sx,
      }}
    >
      <MuiMarkdown
        {...{
          hideLineNumbers,
          children,
          prismTheme,
          codeWrapperStyles,
          Highlight,
          themes,
          options,
        }}
      />
    </Box>
  );
}
