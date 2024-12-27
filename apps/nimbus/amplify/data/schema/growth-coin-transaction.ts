import { a } from '@aws-amplify/backend';

export const growthCoinTransactionSchema = {
  GrowthCoinTransactionSource: a.enum([
    'LIFESCORE',
    'JOURNAL',
    'FEEDBACK',
    'CHALLENGE',
    'DASHBOARD',
    'LIVE_EVENT',
    'LEGACY_PROFILE'
  ]),
  GrowthCoinTransactionSourceEvent: a.enum([
    'DAILY_LIFESCORE_ASSESSMENT_COMPLETED',
    'WHOLE_LIFE_LIFESCORE_ASSESSMENT_COMPLETED',
    'WHOLE_LIFE_FIRST_LIFESCORE_ASSESSMENT_COMPLETED',
    'LIFESCORE_ACHIEVEMENT',

    'JOURNAL_CREATED',

    'ISSUE_REPORTED',
    'FEEDBACK_REPORTED',

    'CHALLENGE_COMPLETED',
    'CHALLENGE_TASK_COMPLETED',
    'GROWTH_LOOP_COMPLETED',

    'LIVE_EVENT_COMPLETED',

    'LEGACY_LIVE_EVENT_FIRST_COMPLETED',
    'LEGACY_TEAM_ASSESSMENT_CREATED',
    'LEGACY_USER_PROFILE_COMPLETION',
    'LEGACY_DAILY_HABIT_DELETED',
    'LEGACY_WEEKLY_ASSESSMENT_CREATED',
    'LEGACY_WEEKLY_ASSESSMENT_DELETED',
    'LEGACY_MONTHLY_LIFE_ASSESSMENT_DELETED',
    'LEGACY_DAILY_JOURNAL_DELETED',
    'LEGACY_CHALLENGE_ALL_TASKS_COMPLETED_ON_TIME',
    'LEGACY_CHALLENGE_REGISTERED'
  ]),
  GrowthCoinTransaction: a
    .model({
      id: a.id(),
      coinsAdded: a.integer().required(),
      startBalance: a.integer().required(),
      endBalance: a.integer().required(),
      createdAt: a.datetime().required(),
      source: a.ref('GrowthCoinTransactionSource').required(),
      sourceEvent: a.ref('GrowthCoinTransactionSourceEvent').required(),
      owner: a
        .string()
        .authorization((allow) => [allow.owner().to(['create', 'read'])])
    })
    .disableOperations(['subscriptions', 'update', 'list'])
    .secondaryIndexes((index) => [
      index('owner').sortKeys(['createdAt']),
      index('owner').sortKeys(['source', 'createdAt']),
      index('owner').sortKeys(['sourceEvent', 'createdAt'])
    ])
    .authorization((allow) => [allow.owner()])
};
