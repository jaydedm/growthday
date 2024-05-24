'use client';

import Box from '@mui/material/Box';
import {
  lifescoresPaperContainerStyles,
  pageContainerStyles,
} from '../../styles';
import { AssessmentHeader } from '../components/assessment-header';
import { Trans } from '@lingui/macro';
import { WeeklyAssessmentTopScoreSection } from '../components/weekly-assessment-top-section';
import { WeeklyAssessmentBottomSection } from '../components/weekly-assessment-bottom-section';
import { useEffect } from 'react';
import { lifescoresStore } from '@/stores/lifescore-store';

export default function WeeklyAssessmentPage() {
  useEffect(() => {
    return () => {
      lifescoresStore.set.resetState();
    };
  }, []);

  return (
    <Box sx={pageContainerStyles}>
      <AssessmentHeader
        HeaderTitle={
          <Trans id="life-scores.assessments.weekly.title">Weekly Review</Trans>
        }
        amountOfSteps={6}
      />

      <Box sx={lifescoresPaperContainerStyles}>
        <WeeklyAssessmentTopScoreSection />
        <WeeklyAssessmentBottomSection />
      </Box>
    </Box>
  );
}
