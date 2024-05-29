'use client';

import { Trans } from '@lingui/macro';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import React from 'react';
import { DoubleSidedArrow } from '../../icons';

export function LowHighIcon({
  sx = {},
}: {
  sx?: Record<string, string | number>;
}) {
  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        gap: '1rem',
        ...sx,
      }}
    >
      <Typography variant="body2" sx={{ color: 'text.secondary' }}>
        <Trans id="life-scores.assessments.low">Low</Trans>
      </Typography>
      <DoubleSidedArrow />
      <Typography variant="body2" sx={{ color: 'text.secondary' }}>
        <Trans id="life-scores.assessments.high">High</Trans>
      </Typography>
    </Box>
  );
}
