'use client';

import { Trans } from '@lingui/macro';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import { useTheme } from '@mui/material/styles';
import React, { useCallback, useMemo, useState } from 'react';
import { DoubleSidedArrow } from '../../icons';
import { DailyScoreName } from '../constants/score-names';
import { DailyAssessmentHabitSection } from './daily-assement-habit-section';
import { lifescoresStore } from '@/stores/lifescore-store';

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

        <Box sx={{ display: 'flex', gap: '0.8rem', marginTop: '1.5rem' }}>
          <ScoreButton onClick={onScoreClick} score={1} />
          <ScoreButton onClick={onScoreClick} score={2} />
          <ScoreButton onClick={onScoreClick} score={3} />
          <ScoreButton onClick={onScoreClick} score={4} />
          <ScoreButton onClick={onScoreClick} score={5} />
        </Box>

        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: '1rem',
            marginTop: '1.5rem',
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
      </Box>
    </Box>
  );
}

function ScoreButton({
  score,
  onClick,
}: {
  score: number;
  onClick: (scoreValue: number) => void;
}) {
  const theme = useTheme();

  return (
    <Button
      onClick={() => onClick(score)}
      sx={{
        width: '2.5rem',
        height: '2.5rem',
        borderRadius: '50%',
        minWidth: 0,
        backgroundColor: 'background.paper',
        border: `1px solid ${theme.palette.text.disabled}`,
        color: 'text.primary',
        fontWeight: 500,
        fontSize: '1rem',
        '&:hover': {
          backgroundColor: theme.palette.grey[500],
        },
      }}
    >
      {score}
    </Button>
  );
}
