'use client';

import { useGraphqlClient } from '@/utils/amplify-utils-client';
import { calendarStore } from '@/stores/calendar-store';
import { ChecklistItem, CreateChecklistItemInput } from './types';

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
    // set the query variables
    const queryVariables = {
      filter: {
        date: {
          eq: calendarStore.get.selectedDate().format('YYYY-MM-DD')
        }
      }
    };
    // fetch first time to check for next token
    const firstResponse =
      await graphqlClient.models.ChecklistItem.list(queryVariables);

    if (firstResponse.errors) throw firstResponse.errors;

    // if next token doesn't exist, or results are empty, return
    if (!firstResponse.nextToken || !firstResponse.data.length) {
      return firstResponse.data as unknown as ChecklistItem[];
    }

    // while a next token exists in the response, continue to fetch results
    let results: ChecklistItem[] =
      firstResponse.data as unknown as ChecklistItem[];
    let nextToken: string | null = firstResponse.nextToken;

    while (nextToken) {
      const {
        data,
        errors,
        nextToken: token
      } = await graphqlClient.models.ChecklistItem.list({
        ...queryVariables,
        nextToken
      });
      if (errors) throw errors;
      if (!token) break;
      // merge results
      if (data) results = [...results, ...(data as unknown as ChecklistItem[])];
      nextToken = String(token) || null;
    }
    // return all results
    return results;
  },

  /** Update an existing checklist item. */
  update: async (checklistItem: ChecklistItem) => {
    const { data, errors } = await graphqlClient.models.ChecklistItem.update({
      ...checklistItem,
      owner: undefined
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
