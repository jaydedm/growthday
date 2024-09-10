'use client';

import { useGraphqlClient } from '@/libs/amplify/client';
import { authStore } from '@/stores/auth-store';
import { Checklist, CreateChecklistInput } from './types';

/**
 * Provides the client API for Checklist.
 */
export const createChecklistAPI = (
  graphqlClient: ReturnType<typeof useGraphqlClient>
) => ({
  /** Create a new checklist. */
  create: async (input: CreateChecklistInput) => {
    const { data, errors } = await graphqlClient.models.Checklist.create(input);
    if (errors) throw errors;
    return data as unknown as Checklist;
  },

  /** List all checklists. */
  listAll: async () => {
    // set the query variables
    const queryVariables = {
      owner: authStore.get.userId()
    };
    // fetch first time to check for next token
    const firstResponse =
      await graphqlClient.models.Checklist.list(queryVariables);
    if (firstResponse.errors) throw firstResponse.errors;

    // if next token doesn't exist, or results are empty, return
    if (!firstResponse.nextToken || !firstResponse.data.length) {
      return firstResponse.data as unknown as Checklist[];
    }

    // while a next token exists in the response, continue to fetch results
    let results: Checklist[] = firstResponse.data as unknown as Checklist[];
    let nextToken: string | null = firstResponse.nextToken;

    while (nextToken) {
      const {
        data,
        errors,
        nextToken: token
      } = await graphqlClient.models.Checklist.list({
        ...queryVariables,
        nextToken
      });
      if (errors) throw errors;
      // merge results
      if (data) results = [...results, ...(data as unknown as Checklist[])];
      nextToken = String(token) || null;
    }
    // return all results
    return results;
  },

  /* Get a checklist by date */
  get: async (date: string) => {
    // Note: beginsWith is necessary currently to deal with iOS amplify SDK bug adding Z to end of checklist.date
    const response = await graphqlClient.models.Checklist.list({
      owner: authStore.get.userId()!,
      date: {
        beginsWith: date
      }
    });
    if (response.errors) throw response.errors;
    return response.data;
  },

  /** Update an existing checklist. */
  update: async (checklist: Checklist) => {
    const { data, errors } =
      await graphqlClient.models.Checklist.update(checklist);
    if (errors) throw errors;
    return data as Checklist;
  },

  /** Delete an existing checklist. */
  delete: async (date: string) => {
    const { data, errors } = await graphqlClient.models.Checklist.delete({
      owner: authStore.get.userId()!,
      date
    });
    if (errors) throw errors;
    return data as Checklist;
  }
});
