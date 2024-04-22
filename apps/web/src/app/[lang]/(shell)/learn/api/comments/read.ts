// 'use client';

// import { useGraphqlQuery } from '@/utils/react-query-client';
// import { ListMediaComments } from '../../graphql/queries/list-media-comments.generated';
// import { compact } from '@/utils/compact';

// export function useListMediaCommentQuery(mediaId: string) {
//   return useGraphqlQuery(
//     ListMediaComments,
//     { mediaId },
//     {
//       select: (data) => compact(data.mediaComments?.items),
//     }
//   );
// }
