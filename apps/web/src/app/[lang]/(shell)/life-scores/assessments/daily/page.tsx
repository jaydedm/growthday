'use client';

import Box from '@mui/material/Box';
import { pageContainerStyles } from '../../styles';
import React, { useEffect } from 'react';
import { AssessmentHeader } from '../components/assessment-header';
import { DailyAssessmentTopScoreSection } from '../components/daily-assessment-top-section';
import { DailyAssessmentBottomSection } from '../components/daily-assessment-bottom-section';
import { lifescoresStore } from '@/stores/lifescore-store';
import { Trans } from '@lingui/macro';

export default function AssessmentPage() {
  useEffect(() => {
    return () => {
      lifescoresStore.set.resetState();
    };
  }, []);

  return (
    <Box sx={pageContainerStyles}>
      <AssessmentHeader
        HeaderTitle={
          <Trans id="life-scores.assessments.daily.title">Daily Habits</Trans>
        }
        amountOfSteps={10}
      />
      <Box
        sx={{
          backgroundColor: 'background.paper',
          borderRadius: '16px',
          marginTop: '1rem',
          padding: '0.5rem',
        }}
      >
        <DailyAssessmentTopScoreSection />
        <DailyAssessmentBottomSection />
      </Box>
    </Box>
  );
}
