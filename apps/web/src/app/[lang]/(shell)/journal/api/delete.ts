// 'use client';

// import { produce } from 'immer';
// import { useGraphqlClient } from '@/utils/amplify-utils-client';
// import {
//   DeleteJournal,
//   DeleteJournalMutationVariables,
// } from '../graphql/mutations/delete-journal.generated';
// import { listJournalsQueryKey, PaginatedListJournalsQuery } from './list';
// import { QueryKey, useMutation, useQueryClient } from '@tanstack/react-query';

// export function useDeleteJournal() {
//   const queryClient = useQueryClient();
//   const graphqlClient = useGraphqlClient();
//   const queryKey = listJournalsQueryKey().slice(0, -1) as QueryKey;

//   return useMutation({
//     async mutationFn(variables: DeleteJournalMutationVariables) {
//       const response = await graphqlClient.graphql({
//         query: DeleteJournal,
//         variables,
//       });
//       if (response.errors?.length) {
//         throw response.errors;
//       }
//       return response.data;
//     },
//     onMutate: (variables) => {
//       const previousJournals =
//         queryClient.getQueriesData<PaginatedListJournalsQuery>({ queryKey });

//       previousJournals.forEach(([queryKey]) => {
//         queryClient.setQueryData<PaginatedListJournalsQuery>(
//           queryKey,
//           (journalData) =>
//             produce(journalData, (draft) => {
//               draft?.pages.forEach((page) => {
//                 if (page.journals?.items) {
//                   page.journals.items = page.journals.items.filter(
//                     (journal) => journal?.id !== variables.input.id
//                   );
//                 }
//               });
//             })
//         );
//       });

//       return { previousJournals };
//     },
//     onError: (error, deletedJournal, context) => {
//       console.error('Error deleting journal: ', error, deletedJournal);
//       context?.previousJournals.forEach(([queryKey, journalData]) => {
//         queryClient.setQueryData(queryKey, journalData);
//       });
//     },
//   });
// }
