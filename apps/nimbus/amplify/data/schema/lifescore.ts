import { a } from '@aws-amplify/backend';

export const lifescoreSchema = {
  DailyLifescore: a
    .model({
      clarityScore: a.integer().required(),
      energyScore: a.integer().required(),
      necessityScore: a.integer().required(),
      productivityScore: a.integer().required(),
      influenceScore: a.integer().required(),
      courageScore: a.integer().required(),
      movementScore: a.integer().required(),
      moodScore: a.integer().required(),
      sleepScore: a.integer().required(),
      nutritionScore: a.integer().required(),
      averageScorePercentage: a.integer().required(),
      createdAt: a.datetime().required(),
      parentId: a.string(),
      owner: a
        .string()
        .authorization((allow) => [
          allow.owner().to(['create', 'read', 'delete'])
        ])
    })
    .disableOperations(['subscriptions', 'update', 'list'])
    .secondaryIndexes((index) => [
      index('owner').sortKeys(['createdAt']),
      index('parentId').sortKeys(['owner'])
    ])
    .authorization((allow) => [allow.owner()]),

  MonthlyLifescore: a
    .model({
      healthScore: a.integer().required(),
      mentalAndEmotionalScore: a.integer().required(),
      partnerAndLoveScore: a.integer().required(),
      familyScore: a.integer().required(),
      friendScore: a.integer().required(),
      missionScore: a.integer().required(),
      experienceScore: a.integer().required(),
      spiritScore: a.integer().required(),
      financeScore: a.integer().required(),
      learningScore: a.integer().required(),
      averageScorePercentage: a.integer().required(),
      createdAt: a.datetime().required(),
      parentId: a.string(),
      owner: a
        .string()
        .authorization((allow) => [
          allow.owner().to(['create', 'read', 'delete'])
        ])
    })
    .disableOperations(['subscriptions', 'update', 'list'])
    .secondaryIndexes((index) => [
      index('owner').sortKeys(['createdAt']),
      index('parentId').sortKeys(['owner'])
    ])
    .authorization((allow) => [allow.owner()])
};
