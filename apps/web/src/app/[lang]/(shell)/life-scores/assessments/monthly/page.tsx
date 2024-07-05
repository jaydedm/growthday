'use client';

import React from 'react';
import { MonthlyScoreName } from '../constants/score-names';
import { DailyAndMonthlyAssessmentPage } from '../components/daily-and-monthly-assessment-page';
import { Trans } from '@lingui/macro';
import { monthlyHabits } from '../constants/monthly-habits';
import { MonthlyAssessmentBottomSection } from '../components/monthly-assessment-bottom-section';

export default function MonthlyAssessmentPage() {
  return (
    <DailyAndMonthlyAssessmentPage
      habits={monthlyHabits}
      ScoreName={MonthlyScoreName}
      HeaderTitle={
        <Trans id="life-scores.assessments.monthly.title">
          Monthly Whole Life
        </Trans>
      }
      AssessmentBottomSection={
        <MonthlyAssessmentBottomSection lifescoreType='monthly' />
      }
      lifescoreType="monthly"
    />
  );
}
