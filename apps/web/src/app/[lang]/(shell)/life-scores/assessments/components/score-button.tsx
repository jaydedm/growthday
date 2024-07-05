'use client';

import Box from '@mui/material/Box';
import { useTheme } from '@mui/material/styles';
import { useEffect, useState } from 'react';
import { lifescoresStore } from '@/stores/lifescore-store';

import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';
import { useLingui } from '@lingui/react';
import { LifescoreType } from '../constants/labels';

export function ScoreButton({
  score,
  onClick,
}: {
  score: number;
  onClick: (scoreValue: number) => void;
}) {
  const { i18n } = useLingui();
  const theme = useTheme();

  return (
    <ToggleButton
      onClick={() => onClick(score)}
      value={score}
      aria-label={i18n.t('life-scores.score-button')}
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
        '&:hover, &.Mui-selected': {
          backgroundColor: theme.palette.grey[500],
        },
      }}
    >
      {score}
    </ToggleButton>
  );
}

export function ScoreButtonGroup({
  onClick,
  lifescoreType,
  sx = {},
}: {
  onClick: (score: number) => void;
  lifescoreType: LifescoreType;
  sx?: Record<string, string | number>;
}) {
  const { i18n } = useLingui();
  const [score, setScore] = useState<number | null>(null);
  const assessmentStep = lifescoresStore.use.assessmentStep();

  useEffect(() => {
    setScore(null);
  }, [assessmentStep]);

  const amountOfScoreButtons = lifescoreType === "daily" ? 5 : 10;

  return (
    <ToggleButtonGroup
      id="lifescore-button-group"
      data-testid="lifescore-button-group"
      value={score}
      exclusive
      onChange={(_, score) => setScore((prev) => (score ? score : prev))}
      aria-label={i18n.t('life-scores.scores-button-group')}
    >
      <Box
        sx={{
          display: 'flex',
          gap: '0.8rem',
          flexWrap: 'wrap',
          ...sx,
        }}
      >
        {[...Array(amountOfScoreButtons).keys()].map((index) => (
          <ScoreButton key={index} onClick={onClick} score={index + 1} />
        ))}
      </Box>
    </ToggleButtonGroup>
  );
}
