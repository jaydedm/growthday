import { DailyLifescore, MonthlyLifescore } from '@/__generated__/API';
import { Trans } from '@lingui/macro';
import { ReactNode } from 'react';
import { DailyScoreName, MonthlyScoreName } from './score-names';

export type LifescoreType = 'daily' | 'monthly';
export type Lifescore = (DailyLifescore | MonthlyLifescore) & {
  previousLifescore?: Lifescore;
};
export type Lifescores = Array<Lifescore>;

export interface LifescoreXY {
  x: Date;
  y: number;
}

export const dailyLifescoreLabels = {
  [DailyScoreName.clarity]: (
    <Trans id="life-scores.assessments.labels.clarity">Clarity</Trans>
  ),

  [DailyScoreName.energy]: (
    <Trans id="life-scores.assessments.labels.energy">Energy</Trans>
  ),
  [DailyScoreName.necessity]: (
    <Trans id="life-scores.assessments.labels.necessity">Necessity</Trans>
  ),
  [DailyScoreName.productivity]: (
    <Trans id="life-scores.assessments.labels.productivity">Productivity</Trans>
  ),
  [DailyScoreName.influence]: (
    <Trans id="life-scores.assessments.labels.influence">Influence</Trans>
  ),
  [DailyScoreName.courage]: (
    <Trans id="life-scores.assessments.labels.courage">Courage</Trans>
  ),
  [DailyScoreName.movement]: (
    <Trans id="life-scores.assessments.labels.movement">Movement</Trans>
  ),
  [DailyScoreName.mood]: (
    <Trans id="life-scores.assessments.labels.mood">Mood</Trans>
  ),
  [DailyScoreName.sleep]: (
    <Trans id="life-scores.assessments.labels.sleep">Sleep</Trans>
  ),
  [DailyScoreName.nutrition]: (
    <Trans id="life-scores.assessments.labels.nutrition">Nutrition</Trans>
  )
};

export const monthlyLifescoreLabels = {
  [MonthlyScoreName.health]: (
    <Trans id="life-scores.assessments.monthly.labels.health">Health</Trans>
  ),
  [MonthlyScoreName.mentalAndEmotional]: (
    <Trans id="life-scores.assessments.monthly.labels.mental-and-emotional">
      Mental & Emotional
    </Trans>
  ),
  [MonthlyScoreName.partnerAndLove]: (
    <Trans id="life-scores.assessments.monthly.labels.partner-and-love">
      Partner & Love
    </Trans>
  ),
  [MonthlyScoreName.family]: (
    <Trans id="life-scores.assessments.monthly.labels.family">Family</Trans>
  ),
  [MonthlyScoreName.friends]: (
    <Trans id="life-scores.assessments.monthly.labels.friends">Friends</Trans>
  ),
  [MonthlyScoreName.mission]: (
    <Trans id="life-scores.assessments.monthly.labels.mission">Mission</Trans>
  ),
  [MonthlyScoreName.experiences]: (
    <Trans id="life-scores.assessments.monthly.labels.experiences">
      Experiences
    </Trans>
  ),
  [MonthlyScoreName.spirit]: (
    <Trans id="life-scores.assessments.monthly.labels.spirit">Spirit</Trans>
  ),
  [MonthlyScoreName.finances]: (
    <Trans id="life-scores.assessments.monthly.labels.finances">Finances</Trans>
  ),
  [MonthlyScoreName.learning]: (
    <Trans id="life-scores.assessments.monthly.labels.learning">Learning</Trans>
  )
};

export const lifescoreTypeLabels: Record<LifescoreType, ReactNode> = {
  daily: <Trans id="life-scores.daily.title">Daily Habits</Trans>,
  monthly: (
    <Trans id="life-scores.monthly.title">Monthly Whole Life Habits</Trans>
  )
};

export const lifescoreDayRanges: Record<LifescoreType, number> = {
  daily: 30,
  monthly: 6 * 30
};

export const lifescorePastHistoryLabels: Record<LifescoreType, ReactNode> = {
  daily: <Trans id="life-scores.daily.time">PAST 30 DAYS</Trans>,
  monthly: <Trans id="life-scores.monthly.time">PAST 6 MONTHS</Trans>
};
