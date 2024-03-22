'use client';

import { Trans } from '@lingui/macro';
import Button from '@mui/material/Button';

export function LogoutButton() {
  return (
    <Button
      id="logout-button"
      data-testid="logout-button"
      onClick={() => {
        analytics.track('Click', {
          element_id: 'logout-button',
          type: 'BUTTON',
          name: 'Logout',
        });
      }}
      variant="outlined"
      href="/sign-out"
    >
      <Trans id="setup.logoutCta">Logout</Trans>
    </Button>
  );
}
