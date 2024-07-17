'use client';

import { Trans } from '@lingui/macro';
import Box from '@mui/material/Box';
import React from 'react';
import { monthlyScoreIcons } from '../../icons';
import { ScoreProgress } from './score-progress';
import { MonthlyScoreName } from '../constants/score-names';
import { lifescoresStore } from '@/stores/lifescore-store';
import { LifescoreType } from '../constants/labels';

export function MonthlyAssessmentBottomSection({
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
          padding: '2rem',
          gap: '1rem'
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
            <Trans id="life-scores.assessments.scores.health">Health</Trans>
          }
          icon={monthlyScoreIcons[MonthlyScoreName.health]}
          progress={scores[MonthlyScoreName.health] ?? 0}
        />

        <ScoreProgress
          lifescoreType={lifescoreType}
          scoreLabel={
            <Trans id="life-scores.assessments.scores.mentalAndEmotional">
              Mental & Emotional
            </Trans>
          }
          icon={monthlyScoreIcons[MonthlyScoreName.mentalAndEmotional]}
          progress={scores[MonthlyScoreName.mentalAndEmotional] ?? 0}
        />

        <ScoreProgress
          lifescoreType={lifescoreType}
          scoreLabel={
            <Trans id="life-scores.assessments.scores.partnerAndLove">
              Partner & Love
            </Trans>
          }
          icon={monthlyScoreIcons[MonthlyScoreName.partnerAndLove]}
          progress={scores[MonthlyScoreName.partnerAndLove] ?? 0}
        />

        <ScoreProgress
          lifescoreType={lifescoreType}
          scoreLabel={
            <Trans id="life-scores.assessments.scores.family">Family</Trans>
          }
          icon={monthlyScoreIcons[MonthlyScoreName.family]}
          progress={scores[MonthlyScoreName.family] ?? 0}
        />

        <ScoreProgress
          lifescoreType={lifescoreType}
          scoreLabel={
            <Trans id="life-scores.assessments.scores.friends">Friends</Trans>
          }
          icon={monthlyScoreIcons[MonthlyScoreName.friends]}
          progress={scores[MonthlyScoreName.friends] ?? 0}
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
            <Trans id="life-scores.assessments.scores.mission">Mission</Trans>
          }
          icon={monthlyScoreIcons[MonthlyScoreName.mission]}
          progress={scores[MonthlyScoreName.mission] ?? 0}
        />

        <ScoreProgress
          lifescoreType={lifescoreType}
          scoreLabel={
            <Trans id="life-scores.assessments.scores.experiences">
              Experiences
            </Trans>
          }
          icon={monthlyScoreIcons[MonthlyScoreName.experiences]}
          progress={scores[MonthlyScoreName.experiences] ?? 0}
        />

        <ScoreProgress
          lifescoreType={lifescoreType}
          scoreLabel={
            <Trans id="life-scores.assessments.scores.spirit">Spirit</Trans>
          }
          icon={monthlyScoreIcons[MonthlyScoreName.spirit]}
          progress={scores[MonthlyScoreName.spirit] ?? 0}
        />

        <ScoreProgress
          lifescoreType={lifescoreType}
          scoreLabel={
            <Trans id="life-scores.assessments.scores.finances">Finances</Trans>
          }
          icon={monthlyScoreIcons[MonthlyScoreName.finances]}
          progress={scores[MonthlyScoreName.finances] ?? 0}
        />

        <ScoreProgress
          lifescoreType={lifescoreType}
          scoreLabel={
            <Trans id="life-scores.assessments.scores.learning">Learning</Trans>
          }
          icon={monthlyScoreIcons[MonthlyScoreName.learning]}
          progress={scores[MonthlyScoreName.learning] ?? 0}
        />
      </Box>
    </Box>
  );
}
