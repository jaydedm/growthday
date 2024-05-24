'use client';

import { EntityItem, ParentEntityItem } from '@/api/entities/types';
import {
  getEntityVariables,
  GetEntityFilterInput,
  getEntityQueryKey,
} from './query-options';

import { useGraphqlClient } from '@/utils/amplify-utils-client';
import { useQuery } from '@tanstack/react-query';

export function useGetEntity(filterInput: GetEntityFilterInput) {
  const queryKey = getEntityQueryKey(filterInput);
  const getOptions = getEntityVariables(filterInput);
  const graphqlClient = useGraphqlClient();

  return useQuery({
    queryKey,
    queryFn: async () => {
      const { data: entity, errors } =
        await graphqlClient.models.Entity.get(getOptions);

      if (errors?.length) {
        throw errors;
      }

      return entity;
    },
  });
}
