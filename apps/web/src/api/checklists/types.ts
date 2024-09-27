import { ItemFrequency, DayOfWeek } from '@/__generated__/API';

/**
 * A type for the child association link between Checklist.items and ChecklistItem.
 */
export type ChecklistChildItem = {
  itemId: string;
  completed: boolean;
  deleted: boolean;
  order: number;
};

/**
 * An interface describing a Checklist.
 */
export interface Checklist {
  date: string;
  createdAt: string;
  updatedAt: string;
  owner: string;
  items: ChecklistChildItem[];
  started: boolean;
  completed: boolean;
}

/**
 * An interface describing a ChecklistItem.
 */
export interface ChecklistItem {
  id: string;
  date: string;
  createdAt?: string;
  updatedAt?: string;
  owner: string;
  title: string;
  frequency: ItemFrequency;
  endDate?: string;
  weekday?: DayOfWeek;
}

/**
 * The type for combining a ChecklistItem with the corresponding Checklist.item into a single object.
 */
export type CombinedChecklistItem = ChecklistItem & Omit<ChecklistChildItem, 'itemId'>;

/**
 * The input for creating a new Checklist.
 */
export type CreateChecklistInput = {
  owner: string;
  date: string;
  items: ChecklistChildItem[];
  started: boolean;
  completed: boolean;
};

/**
 * The input for creating a new ChecklistItem.
 */
export type CreateChecklistItemInput = {
  id: string;
  owner: string;
  title: string;
  date: string;
  frequency: ItemFrequency;
  weekday: DayOfWeek;
};
