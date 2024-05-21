// 'use client';

// import { ListJournalItem } from '../types';
// import { produce } from 'immer';
// import { useGraphqlClient } from '@/utils/amplify-utils-client';
// import {
//   UpdateJournal,
//   UpdateJournalMutationVariables,
// } from '../graphql/mutations/update-journal.generated';
// import { listJournalsQueryKey, PaginatedListJournalsQuery } from './list';
// import {
//   QueryClient,
//   QueryKey,
//   useMutation,
//   useQueryClient,
// } from '@tanstack/react-query';

// const updateJournalInQueryData = (
//   queryClient: QueryClient,
//   previousJournals: [QueryKey, PaginatedListJournalsQuery | undefined][],
//   updatedJournal: ListJournalItem
// ) => {
//   previousJournals.forEach(([queryKey, previousJournalData]) => {
//     queryClient.setQueryData<PaginatedListJournalsQuery>(queryKey, () =>
//       produce(previousJournalData, (draft) => {
//         draft?.pages?.forEach((page) => {
//           page.journals?.items.forEach((journal) => {
//             if (journal && updatedJournal && journal.id === updatedJournal.id) {
//               Object.assign(journal, updatedJournal);
//             }
//           });
//         });
//       })
//     );
//   });
// };

// export function useUpdateJournal() {
//   const queryClient = useQueryClient();
//   const graphqlClient = useGraphqlClient();
//   const queryKey = listJournalsQueryKey().slice(0, -1) as QueryKey;

//   return useMutation({
//     async mutationFn(variables: UpdateJournalMutationVariables) {
//       const response = await graphqlClient.graphql({
//         query: UpdateJournal,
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

//       updateJournalInQueryData(queryClient, previousJournals, {
//         ...variables.input,
//         _version: (variables.input._version ?? 0) + 1,
//       } as ListJournalItem);

//       return { previousJournals };
//     },
//     onError: (error, updatedJournal, context) => {
//       console.error('Error updating journal: ', error, updatedJournal);
//       context?.previousJournals.forEach(([queryKey, journalData]) => {
//         queryClient.setQueryData(queryKey, journalData);
//       });
//     },
//     onSuccess: (data, _, context) => {
//       const updatedJournal = data.journal;
//       if (!updatedJournal) return;
//       updateJournalInQueryData(
//         queryClient,
//         context.previousJournals,
//         updatedJournal
//       );
//     },
//   });
// }
