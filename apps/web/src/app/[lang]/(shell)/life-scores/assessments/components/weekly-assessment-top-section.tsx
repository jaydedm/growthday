'use client';

import { Trans } from '@lingui/macro';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { LowHighIcon } from './LowHighIcon';
import { weeklyHabits } from '../constants/weekly-habits';
import { WeeklyScoreName } from '../constants/score-names';
import { useMemo, useState } from 'react';
import { WeeklyHabitPrompt } from './weekly-habit-prompt';

const weeklyScoreNames = Object.values(WeeklyScoreName);

export function WeeklyAssessmentTopScoreSection() {
  const [currentScoreNameIndex, setCurrentScoreNameIndex] = useState(0);

  const currentScoreName = useMemo(
    () => weeklyScoreNames[currentScoreNameIndex],
    [currentScoreNameIndex]
  );

  return (
    <Box>
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          padding: '1rem',
          backgroundColor: 'background.default',
          borderRadius: '16px 16px 0 0',
        }}
      >
        <Typography
          id="lifescore-weekly-assessment-metric"
          data-testid="lifescore-weekly-assessment-metric"
          variant="h2"
          sx={{ fontSize: '1.5rem', fontWeight: 700 }}
        >
          {weeklyHabits[currentScoreName].Title}
        </Typography>

        <LowHighIcon />
      </Box>

      <WeeklyHabitPrompt
        scoreName={currentScoreName}
        setCurrentScoreNameIndex={setCurrentScoreNameIndex}
        subPrompts={weeklyHabits[currentScoreName].SubPrompts}
      />
    </Box>
  );
}
