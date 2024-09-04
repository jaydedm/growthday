import { ItemFrequency, DayOfWeek } from '@/__generated__/API';

/**
 * An extendable interface for a Checklist record in GraphQL.
 */
export interface ChecklistRecord {
  date: string;
  createdAt: string;
  updatedAt: string;
  owner: string;
}

/**
 * A type for the child association link between Checklist.items and ChecklistItem.
 */
export type ChecklistChildItem = {
  itemId: string;
  completed: boolean;
  deleted: boolean;
};

/**
 * An interface describing a Checklist.
 */
export interface Checklist extends ChecklistRecord {
  items: ChecklistChildItem[];
  started: boolean;
  completed: boolean;
}

/**
 * An interface describing a ChecklistItem.
 */
export interface ChecklistItem extends ChecklistRecord {
  id: string;
  title: string;
  frequency?: ItemFrequency;
  endDate?: string;
  weekday?: DayOfWeek;
}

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
