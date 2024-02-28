'use client';

import { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import TopNav from './components/top-nav';
import LeftNav from './components/left-nav';

export default function RootTemplate({children}: { children: ReactNode }) {
  return (
    <Box>
      <TopNav />
      <LeftNav />
      <Box
        sx={{
          paddingLeft: {
            xs: '60px',
            md: '150px',
            lg: '240px'
          }
        }}
      >
        {children}
      </Box>
    </Box>
  )
}