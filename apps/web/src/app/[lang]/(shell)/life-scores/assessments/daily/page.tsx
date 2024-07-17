'use client';

import React from 'react';
import { DailyScoreName } from '../constants/score-names';

import { dailyHabits } from '../constants/daily-habits';
import { DailyAndMonthlyAssessmentPage } from '../components/daily-and-monthly-assessment-page';
import { Trans } from '@lingui/macro';
import { DailyAssessmentBottomSection } from '../components/daily-assessment-bottom-section';

export default function DailyAssessmentPage() {
  return (
    <DailyAndMonthlyAssessmentPage
      habits={dailyHabits}
      ScoreName={DailyScoreName}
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
