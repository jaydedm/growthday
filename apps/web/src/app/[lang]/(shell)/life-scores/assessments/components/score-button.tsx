'use client';

import Box from '@mui/material/Box';
import { useTheme } from '@mui/material/styles';
import { useEffect, useState } from 'react';
import { lifescoresStore } from '@/stores/lifescore-store';

import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';
import { useLingui } from '@lingui/react';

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
  sx = {},
}: {
  onClick: (score: number) => void;
  sx?: Record<string, string | number>;
}) {
  const { i18n } = useLingui();
  const [score, setScore] = useState<number | null>(null);
  const assessmentStep = lifescoresStore.use.assessmentStep();

  useEffect(() => {
    setScore(null);
  }, [assessmentStep]);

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
        <ScoreButton onClick={onClick} score={1} />
        <ScoreButton onClick={onClick} score={2} />
        <ScoreButton onClick={onClick} score={3} />
        <ScoreButton onClick={onClick} score={4} />
        <ScoreButton onClick={onClick} score={5} />
      </Box>
    </ToggleButtonGroup>
  );
}
