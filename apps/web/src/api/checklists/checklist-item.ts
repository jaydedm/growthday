'use client';

import { useGraphqlClient } from '@/libs/amplify/client';
import { GraphQLResult } from '@aws-amplify/api-graphql';
import { checklistStore } from '@/stores/checklist-store';
import { ChecklistItem, CreateChecklistItemInput } from './types';
import {
  ListChecklistItemByOwnerAndDateQueryVariables,
  ListChecklistItemByOwnerAndFrequencyAndWeekdayQueryVariables,
  ItemFrequency,
  DayOfWeek
} from '@/__generated__/API';
import { authStore } from '@/stores/auth-store';

/**
 * Provides the client graphql API for ChecklistItem.
 */
export const createChecklistItemAPI = (
  graphqlClient: ReturnType<typeof useGraphqlClient>
) => ({
  /** Create a new checklist item. */
  create: async (input: CreateChecklistItemInput) => {
    const { data, errors } =
      await graphqlClient.models.ChecklistItem.create(input);
    if (errors) throw errors;
    return data as unknown as ChecklistItem;
  },

  /** List all checklist items. */
  listAll: async () => {
    const queryVariables = {
      limit: 1000
    };
    const firstResponse =
      await graphqlClient.models.ChecklistItem.list(queryVariables);
    
    if (firstResponse.errors) {
      throw firstResponse.errors;
    }

    // while a next token exists in the response, continue to fetch results
    let results: ChecklistItem[] =
      firstResponse.data as unknown as ChecklistItem[];
    let nextToken: string | null | undefined = firstResponse.nextToken;

    while (nextToken) {
      const nextResponse =
        await graphqlClient.models.ChecklistItem.list({...queryVariables, nextToken});
      if (nextResponse.errors) throw nextResponse.errors;
      // merge results
      if (nextResponse.data) {
        results = [
          ...results,
          ...(nextResponse.data as unknown as ChecklistItem[])
        ];
      }
      if (!nextResponse.nextToken) break;
      nextToken = nextResponse.nextToken;
    }
    // return all results
    return results;
  },

  /** List all checklist items for the currently selected date. */
  listAllForSelectedDate: async () => {
    const queryVariables = listChecklistItemsByOwnerAndDateQueryVariables();
    const firstResponse = (await graphqlClient.graphql({
      query: listChecklistItemsByOwnerAndDateQuery(),
      variables: queryVariables
    })) as GraphQLResult<{
      listChecklistItemByOwnerAndDate: {
        items: ChecklistItem[];
        nextToken: string | null;
      };
    }>;
    if (firstResponse.errors) {
      throw firstResponse.errors;
    }

    // while a next token exists in the response, continue to fetch results
    let results: ChecklistItem[] = firstResponse.data
      .listChecklistItemByOwnerAndDate.items as unknown as ChecklistItem[];
    let nextToken: string | null | undefined =
      firstResponse.data.listChecklistItemByOwnerAndDate.nextToken;

    while (nextToken) {
      const nextResponse = (await graphqlClient.graphql({
        query: listChecklistItemsByOwnerAndDateQuery(nextToken),
        variables: { ...queryVariables, nextToken }
      })) as GraphQLResult<{
        listChecklistItemByOwnerAndDate: {
          items: ChecklistItem[];
          nextToken: string | null;
        };
      }>;
      if (nextResponse.errors) throw nextResponse.errors;
      // merge results
      if (nextResponse.data) {
        results = [
          ...results,
          ...(nextResponse.data.listChecklistItemByOwnerAndDate
            .items as unknown as ChecklistItem[])
        ];
      }
      if (!nextResponse.data.listChecklistItemByOwnerAndDate.nextToken) break;
      nextToken = nextResponse.data.listChecklistItemByOwnerAndDate.nextToken;
    }
    // return all results
    return results;
  },

  /** List all daily recurring checklist items. */
  listAllDailyRecurring: async () => {
    const queryVariables = listDailyRecurringChecklistItemsQueryVariables();
    const firstResponse = (await graphqlClient.graphql({
      query: listRecurringChecklistItemsQuery(),
      variables: queryVariables
    })) as GraphQLResult<{
      listChecklistItemByOwnerAndFrequencyAndWeekday: {
        items: ChecklistItem[];
        nextToken: string | null;
      };
    }>;
    if (firstResponse.errors) throw firstResponse.errors;

    // while a next token exists in the response, continue to fetch results
    let results: ChecklistItem[] = firstResponse.data
      .listChecklistItemByOwnerAndFrequencyAndWeekday
      .items as unknown as ChecklistItem[];
    let nextToken: string | null | undefined =
      firstResponse.data.listChecklistItemByOwnerAndFrequencyAndWeekday
        .nextToken;

    while (nextToken) {
      const nextResponse = (await graphqlClient.graphql({
        query: listRecurringChecklistItemsQuery(),
        variables: queryVariables
      })) as GraphQLResult<{
        listChecklistItemByOwnerAndFrequencyAndWeekday: {
          items: ChecklistItem[];
          nextToken: string | null;
        };
      }>;
      if (nextResponse.errors) {
        throw nextResponse.errors;
      }
      // merge results
      if (nextResponse.data)
        results = [
          ...results,
          ...(nextResponse.data.listChecklistItemByOwnerAndFrequencyAndWeekday
            .items as unknown as ChecklistItem[])
        ];
      nextToken =
        nextResponse.data.listChecklistItemByOwnerAndFrequencyAndWeekday
          .nextToken;
    }
    // return all results
    return results;
  },

  /** List all weekly recurring checklist items by weekday. */
  listAllWeeklyRecurring: async () => {
    const queryVariables = listWeeklyRecurringChecklistItemsQueryVariables();
    const firstResponse = (await graphqlClient.graphql({
      query: listRecurringChecklistItemsQuery(queryVariables.weekday),
      variables: queryVariables
    })) as GraphQLResult<{
      listChecklistItemByOwnerAndFrequencyAndWeekday: {
        items: ChecklistItem[];
        nextToken: string | null;
      };
    }>;

    // while a next token exists in the response, continue to fetch results
    let results: ChecklistItem[] = firstResponse.data
      .listChecklistItemByOwnerAndFrequencyAndWeekday
      .items as unknown as ChecklistItem[];
    let nextToken: string | null | undefined =
      firstResponse.data.listChecklistItemByOwnerAndFrequencyAndWeekday
        .nextToken;

    while (nextToken) {
      const nextResponse = (await graphqlClient.graphql({
        query: listRecurringChecklistItemsQuery(queryVariables.weekday),
        variables: queryVariables
      })) as GraphQLResult<{
        listChecklistItemByOwnerAndFrequencyAndWeekday: {
          items: ChecklistItem[];
          nextToken: string | null;
        };
      }>;
      if (nextResponse.errors) {
        throw nextResponse.errors;
      }
      // merge results
      if (nextResponse.data)
        results = [
          ...results,
          ...(nextResponse.data.listChecklistItemByOwnerAndFrequencyAndWeekday
            .items as unknown as ChecklistItem[])
        ];
      nextToken =
        nextResponse.data.listChecklistItemByOwnerAndFrequencyAndWeekday
          .nextToken;
    }
    // return all results
    return results;
  },

  /** Update an existing checklist item. */
  update: async (checklistItem: ChecklistItem) => {
    const userId = authStore.get.userId() || '';
    const { data, errors } = await graphqlClient.models.ChecklistItem.update({
      id: checklistItem.id,
      owner: undefined,
      title: checklistItem.title,
      frequency: checklistItem.frequency,
      weekday: DayOfWeek.NONE,
      endDate: checklistItem.endDate
    });
    if (errors) throw errors;
    return data as ChecklistItem;
  },

  /** Delete an existing checklist item. */
  delete: async (id: string) => {
    const { data, errors } = await graphqlClient.models.ChecklistItem.delete({
      id
    });
    if (errors) throw errors;
    return data as ChecklistItem;
  }
});

/**
 * Returns the query for the list checklist items by owner and date query.
 */
export function listChecklistItemsByOwnerAndDateQuery(nextToken?: string) {
  const queryString = `
    query ListChecklistItems(
      $owner: String!,
      $date: String!
      ${nextToken ? ', $nextToken: String' : ''}
    ) {
      listChecklistItemByOwnerAndDate(
        owner: $owner,
        date: {
          beginsWith: $date
        }
        ${nextToken ? ', nextToken: $nextToken' : ''}
      ) {
        nextToken
        items {
          createdAt
          date
          endDate
          frequency
          id
          owner
          title
          updatedAt
          weekday
        }
      }
    }
  `;
  return queryString;
}

/**
 * Returns the query variables for the list checklist items by owner and date query.
 */
export function listChecklistItemsByOwnerAndDateQueryVariables() {
  const queryVariables = {
    owner: authStore.get.userId() || '',
    date: checklistStore.get.selectedDate().format('YYYY-MM-DD'),
  };
  return queryVariables;
}

/**
 * Returns the query key for the list checklist items by owner and date query.
 */
export function listChecklistItemsByOwnerAndDateQueryKey(
  variables = listChecklistItemsByOwnerAndDateQueryVariables()
) {
  return ['ListChecklistItemsByOwnerAndDate', variables];
}

/**
 * Returns the query for the list recurring checklist items query.
 */
export function listRecurringChecklistItemsQuery(
  weekday?: string,
  nextToken?: string
) {
  const queryString = `
    query listRecurringChecklistItemsQuery(
      $owner: String!,
      $frequency: ItemFrequency!
      ${weekday ? ', $weekday: DayOfWeek!' : ''}
      ${nextToken ? ', $nextToken: String' : ''}
    ) {
      listChecklistItemByOwnerAndFrequencyAndWeekday(
        owner: $owner,
        frequencyWeekday: {
          beginsWith: {
            frequency: $frequency
            ${weekday ? ', weekday: $weekday' : ''}
          }
        },
        ${nextToken ? ', nextToken: $nextToken' : ''}
      ) {
        nextToken
        items {
          createdAt
          date
          endDate
          frequency
          id
          owner
          title
          updatedAt
          weekday
        }
      }
    }
  `;
  return queryString;
}

/**
 * Returns the query variables for the list daily recurring checklist items query.
 */
export function listDailyRecurringChecklistItemsQueryVariables() {
  const queryVariables = {
    owner: authStore.get.userId()!,
    frequency: ItemFrequency.DAILY
  };
  return queryVariables;
}

/**
 * Returns the query key for the list daily recurring checklist items query.
 */
export function listDailyRecurringChecklistItemsQueryKey(
  variables: ListChecklistItemByOwnerAndFrequencyAndWeekdayQueryVariables = listDailyRecurringChecklistItemsQueryVariables()
) {
  return ['ListDailyRecurringChecklistItems', variables];
}

/**
 * Returns the query variables for the list weekly recurring checklist items query.
 */
export function listWeeklyRecurringChecklistItemsQueryVariables() {
  const queryVariables = {
    owner: authStore.get.userId()!,
    frequency: ItemFrequency.WEEKLY,
    weekday: [
      DayOfWeek.SUNDAY,
      DayOfWeek.MONDAY,
      DayOfWeek.TUESDAY,
      DayOfWeek.WEDNESDAY,
      DayOfWeek.THURSDAY,
      DayOfWeek.FRIDAY,
      DayOfWeek.SATURDAY
    ][checklistStore.get.selectedDate().day()]
  };
  return queryVariables;
}

/**
 * Returns the query key for the list weekly recurring checklist items by weekday query.
 */
export function listWeeklyRecurringChecklistItemsQueryKey(
  variables: ListChecklistItemByOwnerAndFrequencyAndWeekdayQueryVariables = listWeeklyRecurringChecklistItemsQueryVariables()
) {
  return ['ListWeeklyRecurringChecklistItems', variables];
}
