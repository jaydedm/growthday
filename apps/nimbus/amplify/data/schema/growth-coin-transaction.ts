import { a } from '@aws-amplify/backend';

export const growthCoinTransactionSchema = {
  GrowthCoinTransactionSource: a.enum([
    'LIFESCORE',
    'JOURNAL',
    'FEEDBACK',
    'CHALLENGE',
    'DASHBOARD'
  ]),
  GrowthCoinTransactionSourceEvent: a.enum([
    'DAILY_LIFESCORE_ASSESSMENT_COMPLETED',
    'WHOLE_LIFE_LIFESCORE_ASSESSMENT_COMPLETED',
    'JOURNAL_CREATED',
    'ISSUE_REPORTED',
    'FEEDBACK_REPORTED',
    'CHALLENGE_TASK_COMPLETED',
    'GROWTH_LOOP_COMPLETED'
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
    .secondaryIndexes((index) => [
      index('owner').sortKeys(['createdAt']),
      index('source').sortKeys(['createdAt']),
      index('sourceEvent').sortKeys(['createdAt']),
      index('owner').sortKeys(['source', 'createdAt']),
      index('owner').sortKeys(['sourceEvent', 'createdAt'])
    ])
    .authorization((allow) => [allow.owner()])
};
