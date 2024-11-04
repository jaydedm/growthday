import { MessageDescriptor } from '@lingui/core';
import { msg } from '@lingui/macro';

export type Intent = {
  id: string;
  title: MessageDescriptor;
};

export const intentList: Intent[] = [
  {
    id: 'PRODUCTIVITY',
    title: msg({
      id: 'onboarding.intent.list.productivity',
      message: 'Productivity'
    })
  },
  {
    id: 'MOTIVATION',
    title: msg({
      id: 'onboarding.intent.list.motivation',
      message: 'Motivation'
    })
  },
  {
    id: 'MINDSET',
    title: msg({ id: 'onboarding.intent.list.mindset', message: 'Mindset' })
  },
  {
    id: 'FINANCES',
    title: msg({ id: 'onboarding.intent.list.finances', message: 'Finances' })
  },
  {
    id: 'DISCIPLINE',
    title: msg({
      id: 'onboarding.intent.list.discipline',
      message: 'Discipline'
    })
  },
  {
    id: 'HABITS',
    title: msg({ id: 'onboarding.intent.list.habits', message: 'Habits' })
  },
  {
    id: 'FAMILY',
    title: msg({ id: 'onboarding.intent.list.family', message: 'Family' })
  },
  {
    id: 'EMOTIONS',
    title: msg({ id: 'onboarding.intent.list.emotions', message: 'Emotions' })
  },
  {
    id: 'GOALS',
    title: msg({ id: 'onboarding.intent.list.goals', message: 'Goals' })
  },
  {
    id: 'LEADERSHIP',
    title: msg({
      id: 'onboarding.intent.list.leadership',
      message: 'Leadership'
    })
  },
  {
    id: 'STRESS',
    title: msg({ id: 'onboarding.intent.list.stress', message: 'Stress' })
  },
  {
    id: 'HEALTH',
    title: msg({ id: 'onboarding.intent.list.health', message: 'Health' })
  },
  {
    id: 'ENTREPRENEURSHIP',
    title: msg({
      id: 'onboarding.intent.list.entrepreneurship',
      message: 'Entrepreneurship'
    })
  },
  {
    id: 'CONFIDENCE',
    title: msg({
      id: 'onboarding.intent.list.confidence',
      message: 'Confidence'
    })
  },
  {
    id: 'COMMUNICATION',
    title: msg({
      id: 'onboarding.intent.list.communication',
      message: 'Communication'
    })
  }
];
