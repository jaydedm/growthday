import { a } from '@aws-amplify/backend';

export const dashboardSchema = {
  DashboardCard: a
    .model({
      date: a.date().required(),
      children: a.hasMany('DashboardCardItem', 'date')
    })
    .disableOperations(['subscriptions'])
    .identifier(['date'])
    .authorization((allow) => [
      allow.guest().to(['read']),
      allow.publicApiKey().to(['read']),
      allow.authenticated().to(['read']),
      allow.group('content')
    ]),
  DashboardCardItem: a
    .model({
      order: a.integer().required(),
      type: a.enum(['ENTITY', 'CHECKLIST', 'JOURNAL', 'LIFESCORE']),
      image: a.ref('CdnImage'),
      date: a.date().required(),
      parent: a.belongsTo('DashboardCard', 'date'),

      entityId: a.id(),
      customPrompt: a.string(),
      assessmentType: a.enum(['DAILY', 'MONTHLY'])
    })
    .disableOperations(['subscriptions'])
    .authorization((allow) => [
      allow.guest().to(['read']),
      allow.publicApiKey().to(['read']),
      allow.authenticated().to(['read']),
      allow.group('content')
    ]),
  DashboardProgress: a
    .model({
      date: a.date().required(),
      completeTime: a.datetime(),
      children: a.ref('DashboardProgressItem').required().array(),

      owner: a.string().required()
    })
    .disableOperations(['subscriptions', 'delete', 'list'])
    .identifier(['owner', 'date'])
    .authorization((allow) => [allow.owner()]),
  DashboardProgressItem: a.customType({
    completeTime: a.datetime(),
    parentId: a.id().required()
  }),

  DashboardStreak: a
    .model({
      startDate: a.date().required(),
      lastActiveDate: a.date().required(),
      count: a.integer().required(),
      owner: a.string().required(),
      leaderboards: a.hasMany('LeaderboardDashboardStreak', 'dashboardStreakId')
    })
    .secondaryIndexes((index) => [index('owner').sortKeys(['lastActiveDate'])])
    .authorization((allow) => [allow.owner().to(['read'])])
};
