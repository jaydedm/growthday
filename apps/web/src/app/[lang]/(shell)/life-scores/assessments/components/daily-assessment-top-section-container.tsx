'use client';

import Typography from '@mui/material/Typography';
import React from 'react';
import { LowHighIcon } from './LowHighIcon';
import { Loading } from '@/components/loading';
import { Stack, StackProps } from '@mui/material';
import { ScoreButtonGroup } from './score-button';
import { LifescoreType } from '../constants/labels';
import { DailyScoreName, MonthlyScoreName } from '../constants/score-names';
import { lifescoresStore } from '@/stores/lifescore-store';

type Props = {
  onScoreClick: (
    scoreName: DailyScoreName | MonthlyScoreName,
    scoreValue: number
  ) => void;
  habit: {
    Icon: React.ReactNode;
    Label: React.ReactNode;
    Prompt: React.ReactNode;
  };
  creatingLifescore: boolean;
  lifescoreType: LifescoreType;
  scoreName: DailyScoreName | MonthlyScoreName;
  StackProps?: StackProps;
  hideIcon?: boolean;
};

export function AssessmentTopScoreSectionContainer({
  onScoreClick,
  habit,
  creatingLifescore,
  lifescoreType,
  scoreName,
  StackProps,
  hideIcon
}: Props) {
  const scores = lifescoresStore.useTracked.scores();
  const currentScore = scores[scoreName];

  return (
    <Stack
      direction="column"
      padding={3}
      borderRadius="inherit"
      alignItems="center"
      spacing={3.5}
      textAlign="center"
      {...StackProps}
      sx={[
        {
          backgroundColor: 'background.default'
        },
        ...(Array.isArray(StackProps?.sx) ? StackProps?.sx : [StackProps?.sx])
      ]}
    >
      <Stack spacing={2.5} direction="column" alignItems="center">
        {!hideIcon && habit.Icon}
        <Typography
          id="lifescore-daily-and-monthly-assessment-metric-label"
          data-testid="lifescore-daily-and-monthly-assessment-metric-label"
          variant="h3"
          sx={{ fontSize: '1.5rem', fontWeight: 600, marginTop: '1rem' }}
        >
          {habit.Label}
        </Typography>

        <Typography
          id="lifescore-daily-and-monthly-assessment-metric-prompt"
          data-testid="lifescore-daily-and-monthly-assessment-metric-prompt"
        >
          {habit.Prompt}
        </Typography>
      </Stack>

      {creatingLifescore && <Loading />}

      {!creatingLifescore && (
        <ScoreButtonGroup
          score={currentScore}
          lifescoreType={lifescoreType}
          onClick={(value) => onScoreClick(scoreName, value)}
        />
      )}

      <LowHighIcon />
    </Stack>
  );
}
