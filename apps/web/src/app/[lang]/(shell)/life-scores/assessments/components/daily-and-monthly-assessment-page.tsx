'use client';

import Box from '@mui/material/Box';
import { lifescoresPaperContainerStyles } from '../../styles';
import { AssessmentHeader } from './assessment-header';
import { AssessmentTopScoreSectionContainer } from './daily-assessment-top-section-container';
import { LifescoreType } from '../constants/labels';
import { PageLayout } from '@/components/layouts/page-layout';
import { useLifescoreState } from '../hooks/use-lifescore-state';
import { cloneElement, ReactNode, ReactElement, useEffect } from 'react';
import { useRouter } from '@/hooks/use-router';

export function DailyAndMonthlyAssessmentPage({
  HeaderTitle,
  AssessmentBottomSection,
  lifescoreType
}: {
  HeaderTitle: ReactNode;
  AssessmentBottomSection: ReactElement;
  lifescoreType: LifescoreType;
}) {
  const router = useRouter();
  const { currentHabit, currentScoreName, isPending, isSuccess, onScoreClick } =
    useLifescoreState(lifescoreType);

  useEffect(() => {
    if (isSuccess) {
      router.replace('/life-scores');
    }
  }, [isSuccess, router]);

  return (
    <PageLayout>
      <AssessmentHeader HeaderTitle={HeaderTitle} amountOfSteps={10} />

      <Box sx={lifescoresPaperContainerStyles}>
        <AssessmentTopScoreSectionContainer
          lifescoreType={lifescoreType}
          scoreName={currentScoreName}
          habit={currentHabit}
          creatingLifescore={isPending || isSuccess}
          onScoreClick={onScoreClick}
        />

        {AssessmentBottomSection && cloneElement(AssessmentBottomSection)}
      </Box>
    </PageLayout>
  );
}
