import { a } from '@aws-amplify/backend';

export const challengeProgressSchema = {
  ChallengeTaskProgress: a.customType({
    id: a.string().required(),
    completeTime: a.datetime(),
    entityId: a.id().required() // challenge task id
  }),
  ChallengeDayProgress: a.customType({
    id: a.string().required(),
    startTime: a.datetime().required(),
    completeTime: a.datetime(),
    entityId: a.id().required(), // challenge day id
    coinsEarned: a.integer(),
    children: a.ref('ChallengeTaskProgress').array()
  }),
  ChallengeProgress: a
    .model({
      entityId: a.id().required(), // challenge id
      startTime: a.datetime().required(),
      endTime: a.datetime().required(),
      completeTime: a.datetime(),
      coinsEarned: a.integer(),
      children: a.ref('ChallengeDayProgress').array(),
      owner: a
        .string()
        .authorization((allow) => [
          allow.owner().to(['create', 'read', 'delete'])
        ])
    })
    .disableOperations(['subscriptions', 'delete'])
    .secondaryIndexes((index) => [index('owner').sortKeys(['endTime'])])
    .authorization((allow) => [allow.owner()])
};
