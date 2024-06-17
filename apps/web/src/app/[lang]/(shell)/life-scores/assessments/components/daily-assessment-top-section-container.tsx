'use client';

import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import React from 'react';
import { LowHighIcon } from './LowHighIcon';
import { ScoreButtonGroup } from './score-button';

export function AssessmentTopScoreSectionContainer({
  onScoreClick,
  habit,
}: {
  onScoreClick: (scoreValue: number) => void;
  habit: {
    Icon: React.ReactNode;
    Label: React.ReactNode;
    Prompt: React.ReactNode;
  };
}) {
  return (
    <Box
      sx={{
        width: '100%',
        backgroundColor: 'background.paper',
        borderRadius: '16px',
        padding: '0.5rem',
      }}
    >
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          flexDirection: 'column',
          backgroundColor: 'background.default',
          borderRadius: '10px',
          padding: '1.5rem',
        }}
      >
        {habit.Icon}
        <Typography
          id="lifescore-daily-and-monthly-assessment-metric-label"
          data-testid="lifescore-daily-and-monthly-assessment-metric-label"
          variant="h3"
          sx={{ fontSize: '1.5rem', fontWeight: 600, marginTop: '1rem' }}
        >
          {habit.Label}
        </Typography>

        {habit.Prompt}
        <ScoreButtonGroup onClick={onScoreClick} sx={{ marginTop: '1.5rem' }} />
        <LowHighIcon sx={{ marginTop: '1.5rem' }} />
      </Box>
    </Box>
  );
}
