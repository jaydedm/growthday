'use client';

import { ListComments } from '../../graphql/queries/list-comments.generated';
import { compact } from '@/utils/compact';
import { useGraphqlQuery } from '@/utils/react-query-client';

export function useListCommentsQuery(entityId: string) {
  return useGraphqlQuery(
    ListComments,
    { entityId },
    {
      select: (data) => compact(data.comments?.items),
    }
  );
}
