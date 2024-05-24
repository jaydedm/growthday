'use client';

import Typography from '@mui/material/Typography';
import React from 'react';
import { DailyScoreName } from '../constants/score-names';
import { dailyHabits } from '../constants/daily-habits';

export function DailyAssessmentHabitSection({
  scoreName,
}: {
  scoreName: DailyScoreName;
}) {
  return (
    <>
      {dailyHabits[scoreName].Icon}
      <Typography
        variant="h3"
        sx={{ fontSize: '1.5rem', fontWeight: 600, marginTop: '1rem' }}
      >
        {dailyHabits[scoreName].Label}
      </Typography>

      {dailyHabits[scoreName].Prompt}
    </>
  );
}
