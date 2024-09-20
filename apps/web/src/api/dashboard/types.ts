import type { Schema } from '@/schema';
import { SelectionSet } from 'aws-amplify/data';

export const dashboardCardSelectionSet = [
  'date',
  'children.id',
  'children.order',
  'children.type',
  'children.image.s3Key',
  'children.image.width',
  'children.image.height',
  'children.date',
  'children.entityId',
  'children.customPrompt',
  'children.assessmentType'
] as const;

export type DashboardCard = SelectionSet<
  Schema['DashboardCard']['type'],
  typeof dashboardCardSelectionSet
>;

export type DashboardCardItem = DashboardCard['children'][number];

export type DashboardProgress = Schema['DashboardProgress']['type'];

export type DashboardProgressItem = NonNullable<
  DashboardProgress['children']
>[number];

export const dashboardStreakSelectionSet = [
  'id',
  'startDate',
  'lastActiveDate',
  'count'
] as const;

export type DashboardStreak = SelectionSet<
  Schema['DashboardStreak']['type'],
  typeof dashboardStreakSelectionSet
>;

export const getLeaderboardSelectionSet = [
  'highestStreakCount',
  'totalCoinsCount'
] as const;

export type GetLeaderboard = SelectionSet<
  Schema['Leaderboard']['type'],
  typeof getLeaderboardSelectionSet
>;

export const listLeaderboardSelectionSet = [
  'highestStreakCount',
  'totalCoinsCount',
  'profile.displayName'
] as const;

export type ListLeaderboard = SelectionSet<
  Schema['Leaderboard']['type'],
  typeof listLeaderboardSelectionSet
>;
