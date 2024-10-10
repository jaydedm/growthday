import { DashboardCardItem } from '@/api/dashboard/types';

export function getThreadIdForCard(card: DashboardCardItem): string {
  if (card.type == 'ENTITY' && card.entityId) {
    return card.entityId;
  } else {
    return `${card.date}-${card.type}`;
  }
}
