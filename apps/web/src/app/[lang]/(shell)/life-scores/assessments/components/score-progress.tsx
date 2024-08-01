'use client';

import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import LinearProgress from '@mui/material/LinearProgress';
import React from 'react';
import { useTheme } from '@mui/material/styles';
import { useLingui } from '@lingui/react';
import { LifescoreType } from '../constants/labels';

export function ScoreProgress({
  scoreLabel,
  icon,
  progress,
  lifescoreType
}: {
  scoreLabel: React.ReactNode;
  icon: React.ReactNode;
  progress: number;
  lifescoreType: LifescoreType;
}) {
  const { i18n } = useLingui();
  const theme = useTheme();

  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        gap: '0.5rem'
      }}
    >
      {icon}

      <Box sx={{ flex: 1 }}>
        <Typography variant="body1" sx={{ fontSize: '1.1rem' }}>
          {scoreLabel}
        </Typography>

        <LinearProgress
          variant="determinate"
          value={progress * (lifescoreType === 'daily' ? 20 : 10)}
          aria-label={i18n.t('life-scores.progress-bar')}
          sx={{
            backgroundColor: theme.palette.grey[500],
            borderRadius: '100px',
            marginTop: '0.5rem'
          }}
        />
      </Box>
    </Box>
  );
}
