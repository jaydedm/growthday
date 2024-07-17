'use client';

import { Trans } from '@lingui/macro';
import Box from '@mui/material/Box';
import React from 'react';
import { dailyScoreIcons } from '../../icons';
import { DailyScoreName } from '../constants/score-names';
import { lifescoresStore } from '@/stores/lifescore-store';
import { ScoreProgress } from './score-progress';
import { LifescoreType } from '../constants/labels';

export function DailyAssessmentBottomSection({
  lifescoreType
}: {
  lifescoreType: LifescoreType;
}) {
  const scores = lifescoresStore.use.scores();

  return (
    <Box
      sx={(theme) => ({
        display: 'flex',
        padding: '2rem 4rem',
        gap: '4rem',
        [theme.breakpoints.down('md')]: {
          flexDirection: 'column',
          gap: '1rem',
          padding: '1rem 2rem'
        }
      })}
    >
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          flex: 1,
          gap: '1.5rem'
        }}
      >
        <ScoreProgress
          lifescoreType={lifescoreType}
          scoreLabel={
            <Trans id="life-scores.assessments.scores.clarity">Clarity</Trans>
          }
          icon={dailyScoreIcons[DailyScoreName.clarity]}
          progress={scores[DailyScoreName.clarity] ?? 0}
        />

        <ScoreProgress
          lifescoreType={lifescoreType}
          scoreLabel={
            <Trans id="life-scores.assessments.scores.energy">Energy</Trans>
          }
          icon={dailyScoreIcons[DailyScoreName.energy]}
          progress={scores[DailyScoreName.energy] ?? 0}
        />

        <ScoreProgress
          lifescoreType={lifescoreType}
          scoreLabel={
            <Trans id="life-scores.assessments.scores.necessity">
              Necessity
            </Trans>
          }
          icon={dailyScoreIcons[DailyScoreName.necessity]}
          progress={scores[DailyScoreName.necessity] ?? 0}
        />

        <ScoreProgress
          lifescoreType={lifescoreType}
          scoreLabel={
            <Trans id="life-scores.assessments.scores.productivity">
              Productivity
            </Trans>
          }
          icon={dailyScoreIcons[DailyScoreName.productivity]}
          progress={scores[DailyScoreName.productivity] ?? 0}
        />

        <ScoreProgress
          lifescoreType={lifescoreType}
          scoreLabel={
            <Trans id="life-scores.assessments.scores.influence">
              Influence
            </Trans>
          }
          icon={dailyScoreIcons[DailyScoreName.influence]}
          progress={scores[DailyScoreName.influence] ?? 0}
        />
      </Box>
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          flex: 1,
          gap: '1.5rem'
        }}
      >
        <ScoreProgress
          lifescoreType={lifescoreType}
          scoreLabel={
            <Trans id="life-scores.assessments.scores.courage">Courage</Trans>
          }
          icon={dailyScoreIcons[DailyScoreName.courage]}
          progress={scores[DailyScoreName.courage] ?? 0}
        />

        <ScoreProgress
          lifescoreType={lifescoreType}
          scoreLabel={
            <Trans id="life-scores.assessments.scores.movement">Movement</Trans>
          }
          icon={dailyScoreIcons[DailyScoreName.movement]}
          progress={scores[DailyScoreName.movement] ?? 0}
        />

        <ScoreProgress
          lifescoreType={lifescoreType}
          scoreLabel={
            <Trans id="life-scores.assessments.scores.mood">Mood</Trans>
          }
          icon={dailyScoreIcons[DailyScoreName.mood]}
          progress={scores[DailyScoreName.mood] ?? 0}
        />

        <ScoreProgress
          lifescoreType={lifescoreType}
          scoreLabel={
            <Trans id="life-scores.assessments.scores.sleep">Sleep</Trans>
          }
          icon={dailyScoreIcons[DailyScoreName.sleep]}
          progress={scores[DailyScoreName.sleep] ?? 0}
        />

        <ScoreProgress
          lifescoreType={lifescoreType}
          scoreLabel={
            <Trans id="life-scores.assessments.scores.nutrition">
              Nutrition
            </Trans>
          }
          icon={dailyScoreIcons[DailyScoreName.nutrition]}
          progress={scores[DailyScoreName.nutrition] ?? 0}
        />
      </Box>
    </Box>
  );
}
