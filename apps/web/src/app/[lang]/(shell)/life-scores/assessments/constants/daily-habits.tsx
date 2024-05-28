'use client';
import { Trans } from '@lingui/macro';
import Typography from '@mui/material/Typography';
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
  OrangeWhistleIcon,
} from '../../icons';
import { ReactNode } from 'react';

export function DailyHabitPrompt({ Prompt }: { Prompt: React.ReactNode }) {
  return (
    <Typography
      variant="body1"
      sx={{ padding: '1rem 4rem', textAlign: 'center' }}
    >
      {Prompt}
    </Typography>
  );
}

export type DailyOrMonthlyHabit = {
  Icon: ReactNode;
  Label: ReactNode;
  Prompt: ReactNode;
};

export const dailyHabits: Record<DailyScoreName, DailyOrMonthlyHabit> = {
  [DailyScoreName.clarity]: {
    Icon: <OrangeHourglassIcon />,
    Label: <Trans id="life-scores.assessments.labels.clarity">Clarity</Trans>,
    Prompt: (
      <DailyHabitPrompt
        Prompt={
          <Trans id="life-scores.assessments.prompts.clarity">
            I knew my &apos;why&apos; and lived intentionally today.
          </Trans>
        }
      />
    ),
  },
  [DailyScoreName.energy]: {
    Icon: <OrangeLightningIcon />,
    Label: <Trans id="life-scores.assessments.labels.energy">Energy</Trans>,
    Prompt: (
      <DailyHabitPrompt
        Prompt={
          <Trans id="life-scores.assessments.prompts.energy">
            I managed my mental and physical energy well.
          </Trans>
        }
      />
    ),
  },
  [DailyScoreName.necessity]: {
    Icon: <OrangeMedalIcon />,
    Label: (
      <Trans id="life-scores.assessments.labels.necessity">Necessity</Trans>
    ),
    Prompt: (
      <DailyHabitPrompt
        Prompt={
          <Trans id="life-scores.assessments.prompts.necessity">
            I felt it was necessary to be my best and made success a
            &apos;must&apos;.
          </Trans>
        }
      />
    ),
  },
  [DailyScoreName.productivity]: {
    Icon: <OrangeGearIcon />,
    Label: (
      <Trans id="life-scores.assessments.labels.productivity">
        Productivity
      </Trans>
    ),
    Prompt: (
      <DailyHabitPrompt
        Prompt={
          <Trans id="life-scores.assessments.prompts.productivity">
            I worked on things that mattered most today.
          </Trans>
        }
      />
    ),
  },
  [DailyScoreName.influence]: {
    Icon: <OrangeWhistleIcon />,
    Label: (
      <Trans id="life-scores.assessments.labels.influence">Influence</Trans>
    ),
    Prompt: (
      <DailyHabitPrompt
        Prompt={
          <Trans id="life-scores.assessments.prompts.influence">
            I guided or treated others well today.
          </Trans>
        }
      />
    ),
  },
  [DailyScoreName.courage]: {
    Icon: <OrangeShieldIcon />,
    Label: <Trans id="life-scores.assessments.labels.courage">Courage</Trans>,
    Prompt: (
      <DailyHabitPrompt
        Prompt={
          <Trans id="life-scores.assessments.prompts.courage">
            I shared my real self, thoughts, and feelings today.
          </Trans>
        }
      />
    ),
  },
  [DailyScoreName.movement]: {
    Icon: <OrangeMovementIcon />,
    Label: <Trans id="life-scores.assessments.labels.movement">Movement</Trans>,
    Prompt: (
      <DailyHabitPrompt
        Prompt={
          <Trans id="life-scores.assessments.prompts.movement">
            I avoided being sedentary too long and got enough exercise today.
          </Trans>
        }
      />
    ),
  },
  [DailyScoreName.mood]: {
    Icon: <OrangeMoodIcon />,
    Label: <Trans id="life-scores.assessments.labels.mood">Mood</Trans>,
    Prompt: (
      <DailyHabitPrompt
        Prompt={
          <Trans id="life-scores.assessments.prompts.mood">
            I felt positive and in a good mood most of today.
          </Trans>
        }
      />
    ),
  },
  [DailyScoreName.sleep]: {
    Icon: <OrangeMoonIcon />,
    Label: <Trans id="life-scores.assessments.labels.sleep">Sleep</Trans>,
    Prompt: (
      <DailyHabitPrompt
        Prompt={
          <Trans id="life-scores.assessments.prompts.sleep">
            I slept well last night and for a solid 7 to 8 hours.
          </Trans>
        }
      />
    ),
  },
  [DailyScoreName.nutrition]: {
    Icon: <OrangeAppleIcon />,
    Label: (
      <Trans id="life-scores.assessments.labels.nutrition">Nutrition</Trans>
    ),
    Prompt: (
      <DailyHabitPrompt
        Prompt={
          <Trans id="life-scores.assessments.prompts.nutrition">
            I maintained a healthy diet today.
          </Trans>
        }
      />
    ),
  },
};
