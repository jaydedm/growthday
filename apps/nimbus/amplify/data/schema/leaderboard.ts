import { a } from '@aws-amplify/backend';

export const leaderboardSchema = {
  Leaderboard: a
    .model({
      highestStreakCountAndTotalCoinsCount: a.string().required(),
      totalStreaksCount: a.integer().required(),
      highestStreakCount: a.integer().required(),
      totalCoinsCount: a.integer().required(),
      totalReferralsCount: a.integer().required(),
      totalLeadsCount: a.integer().default(0),
      month: a.string().required(),
      ranking: a.integer(),
      owner: a.string().required(),
      userProfileId: a.id().required(),
      profile: a.belongsTo('UserProfile', 'userProfileId'),
      dashboardStreaks: a.hasMany('LeaderboardDashboardStreak', [
        'owner',
        'month'
      ])
    })
    .identifier(['owner', 'month'])
    .secondaryIndexes((index) => [
      index('month').sortKeys(['highestStreakCountAndTotalCoinsCount']),
      index('month').sortKeys(['totalCoinsCount']),
      index('month').sortKeys(['totalReferralsCount'])
    ])
    .authorization((allow) => [
      allow.authenticated().to(['read']),
      allow.owner().to(['read'])
    ]),
  LeaderboardDashboardStreak: a
    .model({
      owner: a.string().required(),
      month: a.string().required(),
      dashboardStreakId: a.string().required(),
      leaderboard: a.belongsTo('Leaderboard', ['owner', 'month']),
      dashboardStreak: a.belongsTo('DashboardStreak', 'dashboardStreakId')
    })
    .disableOperations(['subscriptions', 'delete'])
    .authorization((allow) => [
      allow.authenticated().to(['read']),
      allow.owner().to(['read'])
    ])
};
