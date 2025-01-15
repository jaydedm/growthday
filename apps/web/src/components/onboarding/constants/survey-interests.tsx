import { MessageDescriptor } from '@lingui/core';
import { msg } from '@lingui/macro';

export type SurveyInterest = {
  id: string;
  title: MessageDescriptor;
};

export const surveyInterestList: SurveyInterest[] = [
  {
    id: '1:1',
    title: msg({
      id: 'onboarding.survey-interest.list.1:1',
      message: 'Receiving Personalized 1:1 Coaching'
    })
  },
  {
    id: 'MEETUPS',
    title: msg({
      id: 'onboarding.survey-interest.list.meetups',
      message: 'Hosting Community Meetups'
    })
  },
  {
    id: 'WORKSHOPS',
    title: msg({
      id: 'onboarding.survey-interest.list.workshops',
      message: 'Attending Live Events & Workshops'
    })
  },
  {
    id: 'COACH',
    title: msg({
      id: 'onboarding.survey-interest.list.coach',
      message: 'Becoming a Certified Coach'
    })
  },
  {
    id: 'MASTERMIND',
    title: msg({
      id: 'onboarding.survey-interest.list.mastermind',
      message: "Joining Brendon's Private Mastermind"
    })
  },
  {
    id: 'NONE',
    title: msg({
      id: 'onboarding.survey-interest.list.none-of-the-above',
      message: "None of the above"
    })
  }
];
