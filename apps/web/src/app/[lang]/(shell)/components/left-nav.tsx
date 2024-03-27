'use client';

import Paper from '@mui/material/Paper';
import { LinkList } from './link-list';

export function LeftNav() {
  return (
    <Paper
      id="left-nav"
      data-testid="left-nav"
      sx={{
        width: '200px',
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
