'use client';

import Box from '@mui/material/Box';
import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';
import { useLingui } from '@lingui/react';
import { LifescoreType } from '../constants/labels';

export function ScoreButton({
  score,
  onClick,
  selected
}: {
  score: number;
  onClick: (scoreValue: number) => void;
  selected?: boolean;
}) {
  const { i18n } = useLingui();

  return (
    <ToggleButton
      selected={selected}
      onClick={() => onClick(score)}
      value={score}
      aria-label={i18n.t('life-scores.score-button')}
      sx={{
        width: '2.5rem',
        height: '2.5rem',
        borderRadius: '50%',
        color: 'text.primary',
        fontSize: '1rem',
        backgroundColor: 'background.paper'
      }}
      color="secondary"
    >
      {score}
    </ToggleButton>
  );
}

export function ScoreButtonGroup({
  onClick,
  lifescoreType,
  sx = {},
  score
}: {
  onClick: (score: number) => void;
  lifescoreType: LifescoreType;
  sx?: Record<string, string | number>;
  score?: number | null;
}) {
  const { i18n } = useLingui();
  const amountOfScoreButtons = lifescoreType === 'daily' ? 5 : 10;

  return (
    <ToggleButtonGroup
      id="lifescore-button-group"
      data-testid="lifescore-button-group"
      exclusive
      aria-label={i18n.t('life-scores.scores-button-group')}
    >
      <Box
        sx={{
          display: 'flex',
          gap: '0.8rem',
          flexWrap: 'wrap',
          ...sx
        }}
      >
        {[...Array(amountOfScoreButtons).keys()].map((index) => (
          <ScoreButton
            key={index}
            onClick={onClick}
            score={index + 1}
            selected={score === index + 1}
          />
        ))}
      </Box>
    </ToggleButtonGroup>
  );
}
