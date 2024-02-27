'use client';

import { ReactNode } from 'react';
import Box from '@mui/material/Box';
import TopNav from './components/top-nav';

export default function RootTemplate({children}: { children: ReactNode }) {
  return (
    <Box sx={{ pt: { xs: '48px', sm: '64px' } }}>
      <TopNav />
      {children}
    </Box>
  )
}