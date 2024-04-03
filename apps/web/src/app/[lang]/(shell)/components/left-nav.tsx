'use client';

import Paper from '@mui/material/Paper';
import { LinkList } from './link-list';

export function LeftNav() {
  return (
    <Paper
      id="left-nav"
      data-testid="left-nav"
      sx={{
        overflowY: 'auto',
        height: 'calc(100vh - 64px)',
        borderRadius: 0,
        px: 0,
        py: 2,
        position: 'fixed',
        display: {
          xs: 'none',
          sm: 'block',
        },
      }}
    >
      <LinkList />
    </Paper>
  );
}
