'use client';

import { ListComments } from '../../graphql/queries/list-comments.generated';
import { compact } from '@/utils/compact';
import { useGraphqlQuery } from '@/utils/react-query-client';

export function useListCommentsQuery(
  entityId: string,
  userProfileOwner: string
) {
  return useGraphqlQuery(
    ListComments,
    { entityId, userProfileOwner },
    {
      select: (data) => compact(data.comments?.items),
    }
  );
}
