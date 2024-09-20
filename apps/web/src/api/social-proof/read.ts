'use client';

import { SocialProof } from '@/__generated__/API';
import { useGraphqlClient } from '@/libs/amplify/client';
import type { Schema } from '@/schema';
import { useQuery } from '@tanstack/react-query';
import { SelectionSet } from 'aws-amplify/data';

export const getSocialProofQueryKey = (parentId: SocialProof['parentId']) => [
  'socialProof',
  parentId
];

export const socialProofSelectionSet = [
  'joinCount',
  'likesCount',
  'commentsCount',
  'sharesCount',
  'viewerCount',
  'rsvpCount',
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
    },
    enabled: !!parentId
  });
};
