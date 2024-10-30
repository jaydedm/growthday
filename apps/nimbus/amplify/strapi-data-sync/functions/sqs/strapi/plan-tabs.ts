import { IPlanSelect } from './plan-select';

/**
 * Model definition for PlanTabs
 */
export interface IPlanTabs {
  id: number;
  plans: IPlanSelect[];
  createdAt?: string | null;
  updatedAt?: string | null;
  publishedAt?: string | null;
}
