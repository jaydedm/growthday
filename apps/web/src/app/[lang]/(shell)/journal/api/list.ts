// 'use client';

// import {
//   SearchableJournalSortableFields,
//   SearchableSortDirection,
// } from '@/__generated__/API';
// import { JournalType } from '@/models';
// import { useGraphqlClient } from '@/utils/amplify-utils-client';
// import {
//   ListJournals,
//   ListJournalsQuery,
//   ListJournalsQueryVariables,
// } from '../graphql/queries/list-journals.generated';
// import compact from 'lodash-es/compact';
// import { createQueryKey } from '@/utils/create-query-key';
// import {
//   InfiniteData,
//   QueryKey,
//   useInfiniteQuery,
// } from '@tanstack/react-query';

// type JournalVariablesInput = {
//   searchTerm?: string;
//   journalType?: JournalType;
// };

// export function getListJournalsVariables({
//   journalType,
//   searchTerm,
// }: JournalVariablesInput = {}): ListJournalsQueryVariables {
//   return {
//     sort: [
//       {
//         field: SearchableJournalSortableFields.Date,
//         direction: SearchableSortDirection.Desc,
//       },
//       {
//         field: SearchableJournalSortableFields.CreatedAt,
//         direction: SearchableSortDirection.Desc,
//       },
//     ],
//     ...(searchTerm || journalType
//       ? {
//           filter: {
//             ...(searchTerm
//               ? {
//                   responses: { wildcard: `*${searchTerm}*` },
//                 }
//               : {}),
//             ...(journalType
//               ? {
//                   journalType: { eq: journalType },
//                 }
//               : {}),
//           },
//         }
//       : {}),
//   };
// }

// export function listJournalsQueryKey(
//   variablesInput: JournalVariablesInput = {}
// ) {
//   return createQueryKey(ListJournals, getListJournalsVariables(variablesInput));
// }

// export function useListJournals(variablesInput: JournalVariablesInput = {}) {
//   const queryKey = listJournalsQueryKey(variablesInput);
//   const variables = getListJournalsVariables(variablesInput);

//   const graphqlClient = useGraphqlClient();

//   return useInfiniteQuery({
//     initialPageParam: undefined as string | undefined,
//     queryKey,
//     queryFn: async ({ pageParam }) => {
//       const response = await graphqlClient.graphql({
//         query: ListJournals,
//         variables: {
//           ...variables,
//           nextToken: pageParam,
//         },
//       });

//       if (response.errors?.length) {
//         throw response.errors;
//       }

//       return response.data;
//     },
//     select: (infiniteData) =>
//       compact(
//         infiniteData.pages.map((page) => page?.journals?.items ?? []).flat(1)
//       ),
//     getNextPageParam: (lastPage, pages) => {
//       return lastPage.journals?.nextToken;
//     },
//   });
// }

// export type PaginatedListJournalsQuery = InfiniteData<
//   ListJournalsQuery,
//   QueryKey
// >;
