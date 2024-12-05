import sortBy from 'lodash-es/sortBy';
import { DashboardCard, DashboardCardItem, DashboardProgress } from '@/api/dashboard/types';
import { QueryClient } from '@tanstack/react-query';
import { getEntityQueryKey } from '@/api/entities/query-options';
import { EntityItem } from '@/api/entities/types';
import { EntityType } from '@/__generated__/API';
import { getDashboardProgressQueryKey } from '@/api/dashboard/query-options';
import { getDashboardCardQueryKey } from '@/api/dashboard/query-options';
import { getDashboardStreakQueryKey } from '@/api/dashboard/query-options';
import { GetLeaderboard } from '@/api/leaderboard/types';
import dayjs from 'dayjs';
import { dashboardDevToolStore } from '@/stores/dashboard-dev-tool-store';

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
 * The base analytics payload for a braze dashboard feature event.
 */
type DashboardTaskBasePayload = {
  tasks_completed: number;
  streak_count: number;
}

/**
 * The analytics payload for braze dashboard feature events.
 */
type DashboardTaskPayload = DashboardTaskBasePayload & {
  task_id: DashboardTaskId
}

/**
 * Send braze analytics events related to dashboard task and streak completion.
 */
export function sendBrazeDashboardCompleteEvents(
  queryClient: QueryClient,
  itemId: string,
  date: string
) {
  const progress = getProgressFromCache(queryClient, date);
  const streakCount = getStreakCountFromCache(queryClient, date);
  const dashboardCard = getDashboardCardFromCache(queryClient, date);
  const cards = sortBy(dashboardCard?.children, 'order').filter(
    (card) => card.type
  );
  
  const selectedCard = cards?.find(card => card.id === itemId);
  const tasksCompleted = progress
    ? (progress.children || []).filter(child => child.completeTime !== null).length
    : 0;

  const basePayload: DashboardTaskBasePayload = {
    tasks_completed: tasksCompleted,
    streak_count: streakCount
  };

  // on task complete
  if (selectedCard?.entityId) {
    const entity = getEntityFromCache(queryClient, selectedCard);
    if (entity) {
      const taskId = cardTypeToTaskId(selectedCard.type, entity.entityType as EntityType);
      const payload: DashboardTaskPayload = { ...basePayload, task_id: taskId };
      analytics.track('dashboard_task_completed', payload);
    }
  } else if (selectedCard?.type) {
    const taskId = cardTypeToTaskId(selectedCard.type);
    const payload = { ...basePayload, task_id: taskId };
    analytics.track('dashboard_task_completed', payload);
  }

  // on all tasks complete
  const dashboardCompleted = dashboardCardCompleted(queryClient);
  if (tasksCompleted === 5 && !dashboardCompleted) {
    analytics.track('dashboard_streak_completed', { ...basePayload, streakCount: streakCount });
  }

}

/**
 * Send braze analytics event for a dashboard task starting.
 */
export function sendBrazeDashboardTaskStartedEvent(
  queryClient: QueryClient,
  type: DashboardCardItem['type'],
  entityType?: EntityType,
  entityId?: string
) {
  const date = dashboardDevToolStore.get.date() || dayjs.tz().format('YYYY-MM-DD');
  const progress = getProgressFromCache(queryClient, date);
  const dashboardCard = getDashboardCardFromCache(queryClient, date);
  const streakCount = getStreakCountFromCache(queryClient, date);
  const cards = sortBy(dashboardCard?.children, 'order').filter(
    (card) => card.type
  );

  if (cards) {
    const selectedCard = cards?.find(card => entityType && entityId
      ? card.entityId === entityId
      : card.type === type
    );
    if (selectedCard?.type) {
      const tasksCompleted = progress
        ? (progress.children || []).filter(child => child.completeTime !== null).length
        : 0;
      const taskId = cardTypeToTaskId(selectedCard.type, entityType);

      const payload: DashboardTaskPayload = {
        task_id: taskId,
        tasks_completed: tasksCompleted,
        streak_count: streakCount
      };
      analytics.track('dashboard_task_start', payload);
    }
  }
}

/** Get the entity from cache according to the dashboard card entity id. */
export function getEntityFromCache(queryClient: QueryClient, card: DashboardCardItem) {
  const queryKey = getEntityQueryKey({ id: card.entityId as string });
  const entity = queryClient.getQueryData<EntityItem>(queryKey);
  return entity;
}

/** Get the streak count from cache. */
export function getStreakCountFromCache(queryClient: QueryClient, date: string) {
  const startOfWeek = dayjs.tz(date).startOf('week').format('YYYY-MM-DD');
  const dashboardStreakQueryKey = getDashboardStreakQueryKey(startOfWeek);
  const streakData = queryClient.getQueryData<GetLeaderboard>(dashboardStreakQueryKey);
  const streakCount = streakData?.highestStreakCount || 0;
  return streakCount;
}

/** Get the dashboard progress from cache. */
export function getProgressFromCache(queryClient: QueryClient, date: string) {
  const progressQueryKey = getDashboardProgressQueryKey(date);
  const progressData = queryClient.getQueryData<DashboardProgress>(progressQueryKey);
  return progressData;
}

/** Get the dashboard card from the cache. */
export function getDashboardCardFromCache(queryClient: QueryClient, date: string) {
  const dashboardCardQueryKey = getDashboardCardQueryKey(date);
  const dashboardCardData = queryClient.getQueryData<DashboardCard>(dashboardCardQueryKey);
  return dashboardCardData;
}

/** Get the dashboard card item from cache by entity id. */
export function getDashboardCardItemFromCache(queryClient: QueryClient, type: DashboardCardItem['type'], entityId?: string) {
  const date = dashboardDevToolStore.get.date() || dayjs.tz().format('YYYY-MM-DD');
  const dashboardCard = getDashboardCardFromCache(queryClient, date);
  const cards = sortBy(dashboardCard?.children, 'order').filter(
    (card) => card.type
  );
  if (type === 'ENTITY' && entityId) {
    return (cards || []).find(card => card.entityId === entityId);
  } else {
    return (cards || []).find(card => card.type === type);
  }
} 

/** Returns whether or not the dashboard card has been completed. */
export function dashboardCardCompleted(queryClient: QueryClient) {
  const date = dashboardDevToolStore.get.date() || dayjs.tz().format('YYYY-MM-DD');
  const progress = getProgressFromCache(queryClient, date);
  return progress?.completeTime && progress?.completeTime !== null; 
}

/** Returns whether or not the dashboard card item has been completed.  */
export function dashboardCardItemCompleted(queryClient: QueryClient, type: DashboardCardItem['type'], entityId?: string) {
  const date = dashboardDevToolStore.get.date() || dayjs.tz().format('YYYY-MM-DD');
  const progress = getProgressFromCache(queryClient, date);
  if (!progress || !progress.children) return false;

  const dashboardCardItem = getDashboardCardItemFromCache(queryClient, type, entityId);
  if (!dashboardCardItem) return false;

  const progressItem = progress.children.find(child => child.parentId === dashboardCardItem.id);
  if (!progressItem) return false;
  
  return progressItem.completeTime && progressItem.completeTime !== null; 
}

/**
 * Convert a dashboard card item type and an optional entity type into a braze dashboard event id.
 */
export function cardTypeToTaskId(type: DashboardCardItem['type'], entityType?: EntityType) {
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
      throw new Error('Dashboard card value passed that will not pass to Braze.');
  }
}
