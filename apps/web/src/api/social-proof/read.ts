'use client';

import { useGraphqlClient } from '@/utils/amplify-utils-client';
import { useQuery } from '@tanstack/react-query';
import { SocialProof } from '@/__generated__/API';
import { SelectionSet } from 'aws-amplify/data';
import type { Schema } from '@/schema';

export const getSocialProofQueryKey = (parentId: SocialProof['parentId']) => [
  'socialProof',
  parentId
];

export const socialProofSelectionSet = [
  'joinCount',
  'likesCount',
  'commentsCount',
  'sharesCount',
  'parentId',
  'version'
] as const;

export type SocialProofQueryResponse = SelectionSet<
  Schema['SocialProof']['type'],
  typeof socialProofSelectionSet
>;

export const useGetSocialProof = (parentId: SocialProof['parentId']) => {
  const graphqlClient = useGraphqlClient();

  return useQuery({
    queryKey: getSocialProofQueryKey(parentId),
    queryFn: async () => {
      // Get the social proof for the current entity
      const { data, errors } = await graphqlClient.models.SocialProof.get(
        { parentId },
        {
          selectionSet: socialProofSelectionSet
        }
      );

      if (errors?.length) {
        throw errors;
      }

      return data;
    }
  });
};
