import { DashboardCardItem } from '@/api/dashboard/types';

export type DashboardCardProps = {
  card: DashboardCardItem;
  onComplete?: () => void;
  isComplete: boolean;
};
