'use client';

import Box from '@mui/material/Box';
import { MuiMarkdown, MuiMarkdownProps } from 'mui-markdown';

export function Markdown(props: MuiMarkdownProps) {
  return (
    <Box
      sx={{
        'p,h1,h2,h3,h4,h5,h6': { mb: 2 },
        hr: { my: 2 },
      }}
    >
      <MuiMarkdown {...props} />
    </Box>
  );
}
