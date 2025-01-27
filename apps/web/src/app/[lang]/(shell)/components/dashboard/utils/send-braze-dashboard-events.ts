import { getCurrentStreakCount } from './get-current-streak-count';
import sortBy from 'lodash-es/sortBy';
import {
  DashboardCard,
  DashboardCardItem,
  DashboardProgress
} from '@/api/dashboard/types';
import { QueryClient } from '@tanstack/react-query';
import { getEntityQueryKey } from '@/api/entities/query-options';
import { EntityItem } from '@/api/entities/types';
import { EntityType } from '@/__generated__/API';
import { getDashboardProgressQueryKey } from '@/api/dashboard/query-options';
import { getDashboardCardQueryKey } from '@/api/dashboard/query-options';
import { listDashboardStreaksQueryKey } from '@/api/dashboard/query-options';
import dayjs from 'dayjs';
import { dashboardDevToolStore } from '@/stores/dashboard-dev-tool-store';
import { DashboardStreak } from '@/api/dashboard/types';

/**
 * Map app specific feature labels to braze feature labels.
 */
enum DashboardTaskId {
  DAILYFIRE = 'daily_fire',
  JOURNAL = 'morning_journal',
  CHECKLIST = 'checklist',
  FEATURED_VIDEO = 'featured_training',
  LIFESCORE = 'evening_reflection'
}

/**
 * The analytics payload for braze dashboard_task_start and dashboard_task_completed event.
 */
type DashboardTaskPayload = {
  task_id: DashboardTaskId;
  tasks_completed: number;
};

/**
 * The analytics payload for braze dashboard_streak_completed event.
 */
type DashboardStreakPayload = {
  streak_count: number;
};

/**
 * Send braze analytics events related to dashboard task and streak completion.
 */
export function sendBrazeDashboardCompleteEvents(
  queryClient: QueryClient,
  owner: string,
  itemId: string,
  date: string
) {
  const progress = getProgressFromCache(queryClient, owner, date);
  const streakCount = getStreakCountFromCache(queryClient, owner, date);
  const dashboardCard = getDashboardCardFromCache(queryClient, date);
  const cards = sortBy(dashboardCard?.children, 'order').filter(
    (card) => card.type
  );

  const selectedCard = cards?.find((card) => card.id === itemId);
  const tasksCompleted = progress
    ? (progress.children || []).filter((child) => child.completeTime !== null)
        .length
    : 0;

  // on task complete
  if (selectedCard?.entityId) {
    const entity = getEntityFromCache(queryClient, selectedCard);
    if (entity) {
      const taskId = cardTypeToTaskId(
        selectedCard.type,
        entity.entityType as EntityType
      );
      const payload: DashboardTaskPayload = {
        task_id: taskId,
        tasks_completed: tasksCompleted
      };
      analytics.track('dashboard_task_completed', payload);
    }
  } else if (selectedCard?.type) {
    const taskId = cardTypeToTaskId(selectedCard.type);
    const payload: DashboardTaskPayload = {
      task_id: taskId,
      tasks_completed: tasksCompleted
    };
    analytics.track('dashboard_task_completed', payload);
  }

  // on all tasks complete
  const dashboardCompleted = dashboardCardCompleted(queryClient, owner);
  if (tasksCompleted === 5 && dashboardCompleted) {
    const payload: DashboardStreakPayload = {
      streak_count: streakCount
    };
    analytics.track('dashboard_streak_completed', payload);
  }
}

/**
 * Send braze analytics event for a dashboard task starting.
 */
export function sendBrazeDashboardTaskStartedEvent(
  queryClient: QueryClient,
  owner: string,
  type: DashboardCardItem['type'],
  entityType?: EntityType,
  entityId?: string
) {
  const date =
    dashboardDevToolStore.get.date() || dayjs.tz().format('YYYY-MM-DD');
  const progress = getProgressFromCache(queryClient, owner, date);
  const dashboardCard = getDashboardCardFromCache(queryClient, date);
  const streakCount = getStreakCountFromCache(queryClient, owner, date);
  const cards = sortBy(dashboardCard?.children, 'order').filter(
    (card) => card.type
  );

  if (cards) {
    const selectedCard = cards?.find((card) =>
      entityType && entityId ? card.entityId === entityId : card.type === type
    );
    if (selectedCard?.type) {
      const tasksCompleted = progress
        ? (progress.children || []).filter(
            (child) => child.completeTime !== null
          ).length
        : 0;
      const taskId = cardTypeToTaskId(selectedCard.type, entityType);

      const payload: DashboardTaskPayload = {
        task_id: taskId,
        tasks_completed: tasksCompleted
      };
      analytics.track('dashboard_task_start', payload);
    }
  }
}

/** Get the entity from cache according to the dashboard card entity id. */
export function getEntityFromCache(
  queryClient: QueryClient,
  card: DashboardCardItem
) {
  const queryKey = getEntityQueryKey({ id: card.entityId as string });
  const entity = queryClient.getQueryData<EntityItem>(queryKey);
  return entity;
}

/** Get the streak count from cache. */
export function getStreakCountFromCache(
  queryClient: QueryClient,
  owner: string,
  date: string
) {
  const lastStreakDate = dayjs
    .tz(date)
    .locale('en')
    .startOf('week')
    .subtract(1, 'day')
    .format('YYYY-MM-DD');
  const dashboardStreakQueryKey = listDashboardStreaksQueryKey(
    owner,
    lastStreakDate
  );
  const dashboardStreaks = queryClient.getQueryData<DashboardStreak[]>(
    dashboardStreakQueryKey
  );
  return getCurrentStreakCount(dashboardStreaks, date);
}

/** Get the dashboard progress from cache. */
export function getProgressFromCache(
  queryClient: QueryClient,
  owner: string,
  date: string
) {
  const progressQueryKey = getDashboardProgressQueryKey(owner, date);
  const progressData =
    queryClient.getQueryData<DashboardProgress>(progressQueryKey);
  return progressData;
}

/** Get the dashboard card from the cache. */
export function getDashboardCardFromCache(
  queryClient: QueryClient,
  date: string
) {
  const dashboardCardQueryKey = getDashboardCardQueryKey(date);
  const dashboardCardData = queryClient.getQueryData<DashboardCard>(
    dashboardCardQueryKey
  );
  return dashboardCardData;
}

/** Get the dashboard card item from cache by entity id. */
export function getDashboardCardItemFromCache(
  queryClient: QueryClient,
  type: DashboardCardItem['type'],
  entityId?: string
) {
  const date =
    dashboardDevToolStore.get.date() || dayjs.tz().format('YYYY-MM-DD');
  const dashboardCard = getDashboardCardFromCache(queryClient, date);
  const cards = sortBy(dashboardCard?.children, 'order').filter(
    (card) => card.type
  );
  if (type === 'ENTITY' && entityId) {
    return (cards || []).find((card) => card.entityId === entityId);
  } else {
    return (cards || []).find((card) => card.type === type);
  }
}

/** Returns whether or not the dashboard card has been completed. */
export function dashboardCardCompleted(
  queryClient: QueryClient,
  owner: string
) {
  const date =
    dashboardDevToolStore.get.date() || dayjs.tz().format('YYYY-MM-DD');
  const progress = getProgressFromCache(queryClient, owner, date);
  return !!progress?.completeTime;
}

/** Returns whether or not the dashboard card item has been completed.  */
export function dashboardCardItemCompleted(
  queryClient: QueryClient,
  owner: string,
  type: DashboardCardItem['type'],
  entityId?: string
) {
  const date =
    dashboardDevToolStore.get.date() || dayjs.tz().format('YYYY-MM-DD');
  const progress = getProgressFromCache(queryClient, owner, date);
  if (!progress || !progress.children) return false;

  const dashboardCardItem = getDashboardCardItemFromCache(
    queryClient,
    type,
    entityId
  );
  if (!dashboardCardItem) return false;

  const progressItem = progress.children.find(
    (child) => child.parentId === dashboardCardItem.id
  );
  if (!progressItem) return false;

  return !!progressItem?.completeTime;
}

/**
 * Convert a dashboard card item type and an optional entity type into a braze dashboard event id.
 */
export function cardTypeToTaskId(
  type: DashboardCardItem['type'],
  entityType?: EntityType
) {
  switch (type) {
    case 'CHECKLIST':
      return DashboardTaskId.CHECKLIST;
    case 'ENTITY':
      return entityType === EntityType.DAILYFIRE
        ? DashboardTaskId.DAILYFIRE
        : DashboardTaskId.FEATURED_VIDEO;
    case 'JOURNAL':
      return DashboardTaskId.JOURNAL;
    case 'LIFESCORE':
      return DashboardTaskId.LIFESCORE;
    default:
      throw new Error(
        'Dashboard card value passed that will not pass to Braze.'
      );
  }
}
