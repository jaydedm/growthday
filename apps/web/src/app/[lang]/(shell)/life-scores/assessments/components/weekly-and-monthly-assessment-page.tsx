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
import {
  useCreateDailyLifescoreMutation,
  useCreateMonthlyLifescoreMutation,
} from '../../api/create';
import { LifescoreType } from '../constants/labels';

export function DailyAndMonthlyAssessmentPage({
  habits,
  ScoreName,
  HeaderTitle,
  AssessmentBottomSection,
  lifescoreType
}: {
  habits: Record<string, DailyOrMonthlyHabit>;
  ScoreName: typeof DailyScoreName | typeof MonthlyScoreName;
  HeaderTitle: React.ReactNode;
  AssessmentBottomSection: React.ReactElement;
  lifescoreType: Exclude<LifescoreType, 'weekly'>
}) {
  const [creatingLifescore, setCreatingLifescore] = useState(false);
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

        if (prevScoreNameIndex === 9) {
          if (window.analytics) {
            window.analytics.track('Click', {
              element_id: 'lifescore-button-group',
              type: 'BUTTON',
              lifescoreType: lifescoreType,
              description: `${lifescoreType[0].toUpperCase() + lifescoreType.slice(1)} Assessment Completed`,
            });
          }

          setCreatingLifescore(true);

          if (lifescoreType === "daily") {
            createDailyLifescore();
          } else {
            createMonthlyLifescore();
          }

          return prevScoreNameIndex;
        }
        else {
          lifescoresStore.set.assessmentStep(newScoreNameIndex + 1);
        }

        return newScoreNameIndex;
      });
    },
    [
      createDailyLifescore,
      createMonthlyLifescore,
      currentScoreName,
      lifescoreType,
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
          creatingLifescore={creatingLifescore}
        />

        {/* <DailyAssessmentBottomSection /> */}
        {React.cloneElement(AssessmentBottomSection)}
      </Box>
    </Box>
  );
}
