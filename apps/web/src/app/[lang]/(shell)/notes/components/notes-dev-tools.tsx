'use client';

import { ReactQueryDevtools } from '@tanstack/react-query-devtools';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';

export function NotesDevTools() {
  return (
    <Box>
      <Typography>Notes Dev Tools</Typography>
      <ReactQueryDevtools initialIsOpen={false} />
    </Box> 
  )
}