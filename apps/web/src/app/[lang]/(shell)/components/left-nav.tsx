'use client';

import { useLingui } from '@lingui/react';
import Paper from '@mui/material/Paper';
import { LinkList } from './link-list';

export function LeftNav() {
  const { i18n } = useLingui();

  return (
    <Paper
      id="left-nav"
      data-testid="left-nav"
      aria-label={i18n.t('left-nav.aria.left-navigation')}
      role="navigation"
      sx={{
        overflowY: 'auto',
        height: 'calc(100vh - 64px)',
        borderRadius: 0,
        mt: '64px',
        px: 0,
        py: 2,
        position: 'fixed',
        display: {
          xs: 'none',
          sm: 'block'
        }
      }}
    >
      <LinkList />
    </Paper>
  );
}
