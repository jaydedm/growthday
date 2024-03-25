'use client';

import Paper from '@mui/material/Paper';
import Toolbar from '@mui/material/Toolbar';
import { LinkList } from './link-list';

export function LeftNav() {
  return (
    <Paper
      data-testid="left-nav"
      sx={{
        width: '225px',
        minHeight: '100vh',
        borderRadius: '0px',
        p: 0,
        position: 'fixed',
        display: {
          xs: 'none',
          sm: 'block'
        }
      }}>
        <LinkList />
    </Paper>
  );
}
