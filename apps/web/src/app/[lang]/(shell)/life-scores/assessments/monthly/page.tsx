'use client';

import { DailyAndMonthlyAssessmentPage } from '../components/daily-and-monthly-assessment-page';
import { Trans } from '@lingui/macro';
import { MonthlyAssessmentBottomSection } from '../components/monthly-assessment-bottom-section';

export default function MonthlyAssessmentPage() {
  return (
    <DailyAndMonthlyAssessmentPage
      HeaderTitle={
        <Trans id="life-scores.assessments.monthly.title">Whole Life</Trans>
      }
      AssessmentBottomSection={
        <MonthlyAssessmentBottomSection lifescoreType="monthly" />
      }
      lifescoreType="monthly"
    />
  );
}
