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
import { useRouter } from 'next/navigation';
import {
  useCreateDailyLifescoreMutation,
  useCreateMonthlyLifescoreMutation,
} from '../../api/create';

export function DailyAndMonthlyAssessmentPage({
  habits,
  ScoreName,
  HeaderTitle,
  AssessmentBottomSection,
  page,
}: {
  habits: Record<string, DailyOrMonthlyHabit>;
  ScoreName: typeof DailyScoreName | typeof MonthlyScoreName;
  HeaderTitle: React.ReactNode;
  AssessmentBottomSection: React.ReactElement;
  page: 'DAILY' | 'MONTHLY';
}) {
  const router = useRouter();
  const scoresNames = Object.values(ScoreName) as Array<
    DailyScoreName | MonthlyScoreName
  >;

  const [currentScoreNameIndex, setCurrentScoreNameIndex] = useState(0);

  const { mutateAsync: createDailyLifescore } =
    useCreateDailyLifescoreMutation();

  const { mutateAsync: createMonthlyLifescore } =
    useCreateMonthlyLifescoreMutation();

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

        if (prevScoreNameIndex === 9) {
          if (page === 'DAILY') {
            createDailyLifescore();
          } else {
            createMonthlyLifescore();
          }
        }

        return newScoreNameIndex;
      });
    },
    [
      createDailyLifescore,
      createMonthlyLifescore,
      currentScoreName,
      page,
      scoresNames.length,
    ]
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
