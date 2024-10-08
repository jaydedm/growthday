import { GraphQLResult } from '@aws-amplify/api-graphql';
import { ItemFrequency, DayOfWeek } from '@/__generated__/API';


/**
 * An interface describing a Checklist.
 */
export interface Checklist {
  date: string;
  createdAt?: string;
  updatedAt?: string;
  owner: string;
  items: ChecklistChildItem[];
  started: boolean;
  completed: boolean;
}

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
 * An interface describing input for editing or creating a ChecklistItem.
 */
export interface ChecklistItemInput {
  id: string;
  date: string;
  owner: string;
  title: string;
  frequency: ItemFrequency;
  weekday: DayOfWeek;
  endDate?: string;
}

/**
 * The type for combining a ChecklistItem with the corresponding Checklist.item into a single object.
 */
export type CombinedChecklistItem = ChecklistItem & Omit<ChecklistChildItem, 'itemId'>;

/**
 * A checklist with items array populated with full ChecklistItem objects.
 */
export interface PopulatedChecklist {
  date: string;
  createdAt?: string;
  updatedAt?: string;
  owner: string;
  items: CombinedChecklistItem[];
  started: boolean;
  completed: boolean;
} 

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

/**
 * The return type for the listChecklistsByOwnerAndDate query.
 */
export type ListChecklistItemsResult = GraphQLResult<{
  listChecklistItemByOwnerAndDate: {
    items: ChecklistItem[];
    nextToken: string | null;
  }
}>

/**
 * The return type for the listChecklistItemByOwnerAndFrequencyAndWeekday query.
 */
export type ListDailyRecurringChecklistItemsResult = GraphQLResult<{
  listChecklistItemByOwnerAndFrequencyAndWeekday: {
    items: ChecklistItem[];
    nextToken: string | null;
  };
}>