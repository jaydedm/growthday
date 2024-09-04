'use client';

import { DailyAndMonthlyAssessmentPage } from '../components/daily-and-monthly-assessment-page';
import { Trans } from '@lingui/macro';
import { DailyAssessmentBottomSection } from '../components/daily-assessment-bottom-section';

export default function DailyAssessmentPage() {
  return (
    <DailyAndMonthlyAssessmentPage
      HeaderTitle={
        <Trans id="life-scores.assessments.daily.title">Daily Habits</Trans>
      }
      AssessmentBottomSection={
        <DailyAssessmentBottomSection lifescoreType="daily" />
      }
      lifescoreType="daily"
    />
  );
}
