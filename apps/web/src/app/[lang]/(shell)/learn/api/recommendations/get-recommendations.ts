import { GraphqlClient } from '@/libs/amplify/types';
import type { Schema } from '@/schema';
import {
  DefaultError,
  QueryKey,
  UseSuspenseQueryOptions
} from '@tanstack/react-query';

export type RecommenderType =
  Schema['getRecommendations']['args']['recommenderType'];
export type GetRecommendations = Schema['getRecommendations']['returnType'];

export function getRecommendations(
  graphqlClient: GraphqlClient,
  recommenderType: RecommenderType,
  entityTypes: string[] | undefined,
  numResults: number = 12
): UseSuspenseQueryOptions<
  GetRecommendations | null,
  DefaultError,
  GetRecommendations | null,
  QueryKey
> {
  const queryKey = [
    'getRecommendations',
    recommenderType,
    entityTypes,
    numResults
  ];

  return {
    queryKey,
    queryFn: async () => {
      const { data, errors } = await graphqlClient.queries.getRecommendations({
        recommenderType,
        entityTypes,
        numResults
      });

      if (errors && errors.length) {
        console.error('Error calling getRecommendations: ', errors);
        throw new Error(errors.join(', '));
      }

      return data;
    }
  };
}
