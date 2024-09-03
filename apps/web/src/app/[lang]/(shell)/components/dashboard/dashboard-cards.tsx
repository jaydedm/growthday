'use client';

import {
  DashboardCardItemStreakType,
  DashboardCardItemType
} from '@/__generated__/API';
import { DashboardCardItem } from '@/api/dashboard/types';
import sortBy from 'lodash-es/sortBy';
import { ComponentType, useCallback, useMemo } from 'react';
import { DashboardTimelineItem } from './dashboard-timeline-item';
import Timeline from '@mui/lab/Timeline';
import { EntityCard } from './cards/entity-card';
import { JournalCard } from './cards/journal-card';
import { ChecklistCard } from './cards/checklist-card';
import { LifescoreCard } from './cards/lifescore-card';
import { DashboardCardProps } from './cards/types';
import { useCreateDashboardProgress } from '@/api/dashboard/create-progress';
import { useUpdateDashboardProgress } from '@/api/dashboard/update-progress';
import { useGetDashboardProgress } from '@/api/dashboard/get';
import { authStore } from '@/stores/auth-store';
import { keyBy } from 'lodash-es';

const cardComponentMap: Record<
  DashboardCardItemType,
  ComponentType<DashboardCardProps>
> = {
  [DashboardCardItemType.ENTITY]: EntityCard,
  [DashboardCardItemType.JOURNAL]: JournalCard,
  [DashboardCardItemType.CHECKLIST]: ChecklistCard,
  [DashboardCardItemType.LIFESCORE]: LifescoreCard
};

export type DashboardCardsProps = {
  date: string;
  cards: DashboardCardItem[];
  streakType: DashboardCardItemStreakType;
};

export function DashboardCards({ date, cards }: DashboardCardsProps) {
  const userId = authStore.useTracked.userId() ?? '';

  const { data: progress } = useGetDashboardProgress(userId, date);

  const { mutateAsync: createProgress, isPending: createPending } =
    useCreateDashboardProgress(userId, date);

  const { mutateAsync: updateProgress, isPending: updatePending } =
    useUpdateDashboardProgress(date);

  const isPending = createPending || updatePending;

  const sortedCards = useMemo(
    () => sortBy(cards, 'order').filter((card) => card.type),
    [cards]
  );

  const progressMap = useMemo(
    () => keyBy(progress?.children, 'parentId'),
    [progress]
  );

  const onComplete = useCallback(
    async (itemId: string) => {
      if (isPending) return;

      if (progress) {
        await updateProgress(itemId);
      } else {
        await createProgress(itemId);
      }
    },
    [isPending, progress, createProgress, updateProgress]
  );

  return (
    <div>
      <Timeline sx={{ px: 0, mt: 0, ml: { xs: 0, lg: -4 } }}>
        {sortedCards.map((card) => {
          const Component = cardComponentMap[card.type!];
          const isComplete = !!progressMap[card.id]?.completeTime;
          return (
            <DashboardTimelineItem checked={isComplete} key={card.id}>
              <Component
                card={card}
                onComplete={() => !isComplete && onComplete(card.id)}
              />
            </DashboardTimelineItem>
          );
        })}
      </Timeline>
    </div>
  );
}
