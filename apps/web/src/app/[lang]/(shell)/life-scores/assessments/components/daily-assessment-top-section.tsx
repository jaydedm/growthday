'use client';

import Box from '@mui/material/Box';
import React, { useCallback, useMemo, useState } from 'react';
import { DailyScoreName } from '../constants/score-names';
import { lifescoresStore } from '@/stores/lifescore-store';
import { DailyAssessmentHabitSection } from './daily-assessment-habit-section';
import { ScoreButtonGroup } from './score-button';
import { LowHighIcon } from './LowHighIcon';

const dailyScoreNames = Object.values(DailyScoreName);

export function DailyAssessmentTopScoreSection() {
  const [currentScoreNameIndex, setCurrentScoreNameIndex] = useState(0);

  const currentScoreName = useMemo(
    () => dailyScoreNames[currentScoreNameIndex],
    [currentScoreNameIndex]
  );

  const onScoreClick = useCallback(
    (scoreValue: number) => {
      lifescoresStore.set.updateScore(currentScoreName, scoreValue);

      setCurrentScoreNameIndex((prevScoreNameIndex) => {
        const newScoreNameIndex =
          prevScoreNameIndex !== dailyScoreNames.length - 1
            ? prevScoreNameIndex + 1
            : 0;

        lifescoresStore.set.assessmentStep(newScoreNameIndex + 1);

        return newScoreNameIndex;
      });
    },
    [currentScoreName]
  );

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
        <DailyAssessmentHabitSection scoreName={currentScoreName} />
        <ScoreButtonGroup onClick={onScoreClick} sx={{ marginTop: '1.5rem' }} />
        <LowHighIcon sx={{ marginTop: '1.5rem' }} />
      </Box>
    </Box>
  );
}
