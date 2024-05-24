'use client';

import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import LinearProgress from '@mui/material/LinearProgress';
import React from 'react';
import { useTheme } from '@mui/material/styles';
import { useLingui } from '@lingui/react';

export function ScoreProgress({
  scoreLabel,
  icon,
  progress,
}: {
  scoreLabel: React.ReactNode;
  icon: React.ReactNode;
  progress: number;
}) {
  const { i18n } = useLingui();
  const theme = useTheme();

  return (
    <Box>
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: '0.5rem',
        }}
      >
        {icon}
        <Typography variant="body1" sx={{ fontSize: '1.1rem' }}>
          {scoreLabel}
        </Typography>
      </Box>

      <LinearProgress
        variant="determinate"
        value={progress * 20}
        aria-label={i18n.t('life-scores.progress-bar')}
        sx={{
          backgroundColor: theme.palette.grey[500],
          borderRadius: '100px',
          marginTop: '0.5rem',
        }}
      />
    </Box>
  );
}
