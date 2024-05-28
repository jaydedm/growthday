'use client';

import { ReactNode } from 'react';
import { MonthlyScoreName } from './score-names';
import {
  OrangeExperiencesIcon,
  OrangeFamilyIcon,
  OrangeFinancesIcon,
  OrangeFriendsIcon,
  OrangeHealthIcon,
  OrangeLearningIcon,
  OrangeMentalAndEmotionalIcon,
  OrangeMissionIcon,
  OrangePartnerAndLoveIcon,
  OrangeSpiritIcon,
} from '../../icons';
import { Trans } from '@lingui/macro';
import { DailyHabitPrompt, DailyOrMonthlyHabit } from './daily-habits';

export const monthlyHabits: Record<MonthlyScoreName, DailyOrMonthlyHabit> = {
  [MonthlyScoreName.health]: {
    Icon: <OrangeHealthIcon />,
    Label: (
      <Trans id="life-scores.assessments.monthly.labels.health">Health</Trans>
    ),
    Prompt: (
      <DailyHabitPrompt
        Prompt={
          <Trans id="life-scores.assessments.monthly.prompts.health">
            I regularly take care of myself so that I can feel my best. I want
            my overall physical and emotional health (my well-being) to be
            primed and optimized to make me feel energetic and strong each day.
            I strive to eat well, sleep well, and work out so that I have the
            physical vibrancy and stamina to enjoy life and deal with its
            challenges and opportunities.
          </Trans>
        }
      />
    ),
  },
  [MonthlyScoreName.mentalAndEmotional]: {
    Icon: <OrangeMentalAndEmotionalIcon />,
    Label: (
      <Trans id="life-scores.assessments.monthly.labels.mental-and-emotional">
        Mental & Emotional
      </Trans>
    ),
    Prompt: (
      <DailyHabitPrompt
        Prompt={
          <Trans id="life-scores.assessments.monthly.prompts.mental-and-emotional">
            I keep a positive outlook and attitude. I&apos;m cultivating a sense
            of joy and peace in my life so that I can experience positive
            emotions and relationships. I take care of myself by being mindful
            to the energy, focus, and emotions I really want to experience and
            generate in life.
          </Trans>
        }
      />
    ),
  },
  [MonthlyScoreName.partnerAndLove]: {
    Icon: <OrangePartnerAndLoveIcon />,
    Label: (
      <Trans id="life-scores.assessments.monthly.labels.partner-and-love">
        Partner & Love
      </Trans>
    ),
    Prompt: (
      <DailyHabitPrompt
        Prompt={
          <Trans id="life-scores.assessments.monthly.prompts.partner-and-love">
            I feel a consistently deep, trusting, appreciative, soulful, loving
            connection with my significant other. I am patient, respectful, and
            attentive to my partner&apos;s needs. (If single) I live each day
            through my heart and demonstrate compassion and love for others.
          </Trans>
        }
      />
    ),
  },
  [MonthlyScoreName.family]: {
    Icon: <OrangeFamilyIcon />,
    Label: (
      <Trans id="life-scores.assessments.monthly.labels.family">Family</Trans>
    ),
    Prompt: (
      <DailyHabitPrompt
        Prompt={
          <Trans id="life-scores.assessments.monthly.prompts.family">
            I&apos;m present with my family. I create a deep connection and fun
            and positive energy with the family members that I keep in contact
            with. It&apos;s evident that I love my family and I&apos;m doing my
            best for them. I try to forgive their mistakes and be compassionate
            with them.
          </Trans>
        }
      />
    ),
  },
  [MonthlyScoreName.friends]: {
    Icon: <OrangeFriendsIcon />,
    Label: (
      <Trans id="life-scores.assessments.monthly.labels.friends">Friends</Trans>
    ),
    Prompt: (
      <DailyHabitPrompt
        Prompt={
          <Trans id="life-scores.assessments.monthly.prompts.friends">
            My immediate social circle of friends brings connection, fun, and
            positive energy into my life. I seek out positive people and I do my
            best to bring positive energy and real authenticity into all my
            relationships. I spend enough time with friends.
          </Trans>
        }
      />
    ),
  },
  [MonthlyScoreName.mission]: {
    Icon: <OrangeMissionIcon />,
    Label: (
      <Trans id="life-scores.assessments.monthly.labels.mission">Mission</Trans>
    ),
    Prompt: (
      <DailyHabitPrompt
        Prompt={
          <Trans id="life-scores.assessments.monthly.prompts.mission">
            I feel clear, energized, and fulfilled by my work and contributions
            to the world. I believe my work or day&apos;s effort adds real value
            and is a true reflection of my best efforts and contributions. I am
            truly engaged and excited by what I&apos;m doing – it feels like a
            mission, calling, or purpose.
          </Trans>
        }
      />
    ),
  },
  [MonthlyScoreName.experiences]: {
    Icon: <OrangeExperiencesIcon />,
    Label: (
      <Trans id="life-scores.assessments.monthly.labels.experiences">
        Experiences
      </Trans>
    ),
    Prompt: (
      <DailyHabitPrompt
        Prompt={
          <Trans id="life-scores.assessments.monthly.prompts.experiences">
            I plan special experiences – trips, adventures, nights out, time to
            connect or disconnect – so that I enjoy life. I give enough time to
            the things I love in life, including hobbies, interests, and
            non-work goals and adventures.
          </Trans>
        }
      />
    ),
  },
  [MonthlyScoreName.spirit]: {
    Icon: <OrangeSpiritIcon />,
    Label: (
      <Trans id="life-scores.assessments.monthly.labels.spirit">Spirit</Trans>
    ),
    Prompt: (
      <DailyHabitPrompt
        Prompt={
          <Trans id="life-scores.assessments.monthly.prompts.spirit">
            I feel connected to the present moment and vitally alive in my
            spirit. I am congruent with my beliefs and behaviors and I keep my
            faith and values at the forefront of my decisions and daily actions.
          </Trans>
        }
      />
    ),
  },
  [MonthlyScoreName.finances]: {
    Icon: <OrangeFinancesIcon />,
    Label: (
      <Trans id="life-scores.assessments.monthly.labels.finances">
        Finances
      </Trans>
    ),
    Prompt: (
      <DailyHabitPrompt
        Prompt={
          <Trans id="life-scores.assessments.monthly.prompts.finances">
            I am being responsible in how I spend my money. I&apos;m saving
            money for my future. I&apos;m learning the skills necessary to
            develop my ability to earn even more. I am happy with my lifestyle
            and allow myself to enjoy what I&apos;ve built and earned.
          </Trans>
        }
      />
    ),
  },
  [MonthlyScoreName.learning]: {
    Icon: <OrangeLearningIcon />,
    Label: (
      <Trans id="life-scores.assessments.monthly.labels.learning">
        Learning
      </Trans>
    ),
    Prompt: (
      <DailyHabitPrompt
        Prompt={
          <Trans id="life-scores.assessments.monthly.prompts.learning">
            I&apos;m curious and pay attention to the world around me so that I
            can learn new things. I ask questions. I seek to discover new things
            about myself and others. I&apos;ve created a personalized curriculum
            for myself so that I can develop the skills needed to succeed.
          </Trans>
        }
      />
    ),
  },
};
