'use client';

import { ReactNode } from 'react';
import Box from '@mui/material/Box';
import TopNav from './components/top-nav';

export default function RootTemplate({children}: { children: ReactNode }) {
  return (
    <Box>
      <TopNav />
      {children}
    </Box>
  )
}