'use client';

import Box from '@mui/material/Box';
import {
  lifescoresPaperContainerStyles,
  pageContainerStyles,
} from '../../styles';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { AssessmentHeader } from '../components/assessment-header';
import { AssessmentTopScoreSectionContainer } from '../components/daily-assessment-top-section-container';
import { DailyOrMonthlyHabit } from '../constants/daily-habits';
import { DailyScoreName, MonthlyScoreName } from '../constants/score-names';
import { lifescoresStore } from '@/stores/lifescore-store';

export function DailyAndMonthlyAssessmentPage({
  habits,
  ScoreName,
  HeaderTitle,
  AssessmentBottomSection,
}: {
  habits: Record<string, DailyOrMonthlyHabit>;
  ScoreName: typeof DailyScoreName | typeof MonthlyScoreName;
  HeaderTitle: React.ReactNode;
  AssessmentBottomSection: React.ReactElement;
}) {
  const scoresNames = Object.values(ScoreName) as Array<
    DailyScoreName | MonthlyScoreName
  >;

  const [currentScoreNameIndex, setCurrentScoreNameIndex] = useState(0);

  useEffect(() => {
    return () => {
      lifescoresStore.set.resetState();
    };
  }, []);

  const currentScoreName = useMemo(
    () => scoresNames[currentScoreNameIndex],
    [currentScoreNameIndex, scoresNames]
  );

  const onScoreClick = useCallback(
    (scoreValue: number) => {
      lifescoresStore.set.updateScore(currentScoreName, scoreValue);

      setCurrentScoreNameIndex((prevScoreNameIndex) => {
        const newScoreNameIndex =
          prevScoreNameIndex !== scoresNames.length - 1
            ? prevScoreNameIndex + 1
            : 0;

        lifescoresStore.set.assessmentStep(newScoreNameIndex + 1);

        return newScoreNameIndex;
      });
    },
    [currentScoreName, scoresNames.length]
  );

  return (
    <Box sx={pageContainerStyles}>
      <AssessmentHeader HeaderTitle={HeaderTitle} amountOfSteps={10} />

      <Box sx={lifescoresPaperContainerStyles}>
        <AssessmentTopScoreSectionContainer
          onScoreClick={onScoreClick}
          habit={habits[currentScoreName]}
        />

        {/* <DailyAssessmentBottomSection /> */}
        {React.cloneElement(AssessmentBottomSection)}
      </Box>
    </Box>
  );
}
