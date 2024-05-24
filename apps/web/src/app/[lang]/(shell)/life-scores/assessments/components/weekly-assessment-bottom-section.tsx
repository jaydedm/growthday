'use client';

import Box from '@mui/material/Box';
import React from 'react';
import { dailyScoreIcons } from '../../icons';
import { WeeklyScoreName } from '../constants/score-names';
import { ScoreProgress } from './score-progress';
import { weeklyHabits } from '../constants/weekly-habits';
import { lifescoresStore } from '@/stores/lifescore-store';

export function WeeklyAssessmentBottomSection() {
  const scores = lifescoresStore.use.scores();

  return (
    <Box sx={{ display: 'flex', padding: '2rem 4rem', gap: '4rem' }}>
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          flex: 1,
          gap: '1.5rem',
        }}
      >
        <ScoreProgress
          scoreLabel={weeklyHabits[WeeklyScoreName.clarity].Title}
          icon={dailyScoreIcons[WeeklyScoreName.clarity]}
          progress={scores[WeeklyScoreName.clarity] ?? 0}
        />

        <ScoreProgress
          scoreLabel={weeklyHabits[WeeklyScoreName.energy].Title}
          icon={dailyScoreIcons[WeeklyScoreName.energy]}
          progress={scores[WeeklyScoreName.energy] ?? 0}
        />

        <ScoreProgress
          scoreLabel={weeklyHabits[WeeklyScoreName.necessity].Title}
          icon={dailyScoreIcons[WeeklyScoreName.necessity]}
          progress={scores[WeeklyScoreName.necessity] ?? 0}
        />
      </Box>
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          flex: 1,
          gap: '1.5rem',
        }}
      >
        <ScoreProgress
          scoreLabel={weeklyHabits[WeeklyScoreName.productivity].Title}
          icon={dailyScoreIcons[WeeklyScoreName.productivity]}
          progress={scores[WeeklyScoreName.productivity] ?? 0}
        />

        <ScoreProgress
          scoreLabel={weeklyHabits[WeeklyScoreName.influence].Title}
          icon={dailyScoreIcons[WeeklyScoreName.influence]}
          progress={scores[WeeklyScoreName.influence] ?? 0}
        />
        <ScoreProgress
          scoreLabel={weeklyHabits[WeeklyScoreName.courage].Title}
          icon={dailyScoreIcons[WeeklyScoreName.courage]}
          progress={scores[WeeklyScoreName.courage] ?? 0}
        />
      </Box>
    </Box>
  );
}
