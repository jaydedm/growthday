'use client';
import { Trans } from '@lingui/macro';
import { DailyScoreName } from './score-names';
import {
  OrangeAppleIcon,
  OrangeGearIcon,
  OrangeHourglassIcon,
  OrangeLightningIcon,
  OrangeMedalIcon,
  OrangeMoodIcon,
  OrangeMoonIcon,
  OrangeMovementIcon,
  OrangeShieldIcon,
  OrangeWhistleIcon
} from '../../icons';
import { ReactNode } from 'react';
import { dailyLifescoreLabels } from './labels';

export type DailyOrMonthlyHabit = {
  Icon: ReactNode;
  Label: ReactNode;
  Prompt: ReactNode;
};

export const dailyHabits: Record<DailyScoreName, DailyOrMonthlyHabit> = {
  [DailyScoreName.clarity]: {
    Icon: <OrangeHourglassIcon />,
    Label: dailyLifescoreLabels[DailyScoreName.clarity],
    Prompt: (
      <Trans id="life-scores.assessments.prompts.clarity">
        I knew my &apos;why&apos; and lived intentionally today.
      </Trans>
    )
  },
  [DailyScoreName.energy]: {
    Icon: <OrangeLightningIcon />,
    Label: dailyLifescoreLabels[DailyScoreName.energy],
    Prompt: (
      <Trans id="life-scores.assessments.prompts.energy">
        I managed my mental and physical energy well.
      </Trans>
    )
  },
  [DailyScoreName.necessity]: {
    Icon: <OrangeMedalIcon />,
    Label: dailyLifescoreLabels[DailyScoreName.necessity],
    Prompt: (
      <Trans id="life-scores.assessments.prompts.necessity">
        I felt it was necessary to be my best and made success a
        &apos;must&apos;.
      </Trans>
    )
  },
  [DailyScoreName.productivity]: {
    Icon: <OrangeGearIcon />,
    Label: dailyLifescoreLabels[DailyScoreName.productivity],
    Prompt: (
      <Trans id="life-scores.assessments.prompts.productivity">
        I worked on things that mattered most today.
      </Trans>
    )
  },
  [DailyScoreName.influence]: {
    Icon: <OrangeWhistleIcon />,
    Label: dailyLifescoreLabels[DailyScoreName.influence],
    Prompt: (
      <Trans id="life-scores.assessments.prompts.influence">
        I guided or treated others well today.
      </Trans>
    )
  },
  [DailyScoreName.courage]: {
    Icon: <OrangeShieldIcon />,
    Label: dailyLifescoreLabels[DailyScoreName.courage],
    Prompt: (
      <Trans id="life-scores.assessments.prompts.courage">
        I shared my real self, thoughts, and feelings today.
      </Trans>
    )
  },
  [DailyScoreName.movement]: {
    Icon: <OrangeMovementIcon />,
    Label: dailyLifescoreLabels[DailyScoreName.movement],
    Prompt: (
      <Trans id="life-scores.assessments.prompts.movement">
        I avoided being sedentary too long and got enough exercise today.
      </Trans>
    )
  },
  [DailyScoreName.mood]: {
    Icon: <OrangeMoodIcon />,
    Label: dailyLifescoreLabels[DailyScoreName.mood],
    Prompt: (
      <Trans id="life-scores.assessments.prompts.mood">
        I felt positive and in a good mood most of today.
      </Trans>
    )
  },
  [DailyScoreName.sleep]: {
    Icon: <OrangeMoonIcon />,
    Label: dailyLifescoreLabels[DailyScoreName.sleep],
    Prompt: (
      <Trans id="life-scores.assessments.prompts.sleep">
        I slept well last night and for a solid 7 to 8 hours.
      </Trans>
    )
  },
  [DailyScoreName.nutrition]: {
    Icon: <OrangeAppleIcon />,
    Label: dailyLifescoreLabels[DailyScoreName.nutrition],
    Prompt: (
      <Trans id="life-scores.assessments.prompts.nutrition">
        I maintained a healthy diet today.
      </Trans>
    )
  }
};
