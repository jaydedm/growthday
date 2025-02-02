import { SelectionSet } from '@aws-amplify/data-schema/runtime';
import { Schema } from '../../data/resource';
import { getGrowthCoinTransaction } from './graphql';

export type GrowthCoinTransactionSelectedSet = SelectionSet<
  Schema['GrowthCoinTransaction']['type'],
  ['id', 'owner', 'createdAt', 'coinsAdded', 'endBalance', 'startBalance']
>;

// DashboardStreak object fetched from appsync
export type DashboardStreakSelectedSet = SelectionSet<
  Schema['DashboardStreak']['type'],
  ['id', 'count', 'lastActiveDate', 'owner', 'startDate']
>;

// Leaderboard object fetched from appsync
export type LeaderboardSelectedSet = SelectionSet<
  Schema['Leaderboard']['type'],
  [
    'owner',
    'month',
    'totalStreaksCount',
    'highestStreakCount',
    'totalCoinsCount',
    'totalReferralsCount',
    'totalLeadsCount',
    'ranking',
    'userProfileId',
    'dashboardStreaks.dashboardStreak.id',
    'dashboardStreaks.dashboardStreak.startDate',
    'dashboardStreaks.dashboardStreak.lastActiveDate',
    'dashboardStreaks.dashboardStreak.count',
    'dashboardStreaks.dashboardStreak.owner'
  ]
>;

export type UserProfileSelectedSet = SelectionSet<
  Schema['UserProfile']['type'],
  ['owner', 'totalCoinsCount']
>;

export enum FirstPromoterEvent {
  FULFILMENT_PENDING = 'fulfilment_pending',
  LEAD_BECOMES_REFERRAL = 'lead_becomes_referral',
  LEAD_SIGNUP = 'lead_signup',
  PROMOTER_ACCEPTED = 'promoter_accepted',
  REWARD_CREATED = 'reward_created'
}
