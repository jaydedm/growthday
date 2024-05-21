// 'use client';

// import { ListJournalItem } from '../types';
// import dottie from 'dottie';
// import { produce } from 'immer';
// import { useGraphqlClient } from '@/utils/amplify-utils-client';
// import {
//   CreateJournal,
//   CreateJournalMutationVariables,
// } from '../graphql/mutations/create-journal.generated';
// import { listJournalsQueryKey, PaginatedListJournalsQuery } from './list';
// import {
//   QueryClient,
//   QueryKey,
//   useMutation,
//   useQueryClient,
// } from '@tanstack/react-query';
// import { v4 } from 'uuid';

// const addJournalToQueryData = (
//   queryClient: QueryClient,
//   previousJournals: [QueryKey, PaginatedListJournalsQuery | undefined][],
//   newJournal: ListJournalItem
// ) => {
//   previousJournals.forEach(([queryKey, previousJournalData]) => {
//     queryClient.setQueryData<PaginatedListJournalsQuery>(queryKey, () =>
//       produce(previousJournalData, (draft) => {
//         dottie.set(draft ?? {}, 'draft.pages[0].journals.items', []);
//         draft!.pages[0].journals!.items = [
//           newJournal,
//           ...draft!.pages[0].journals!.items,
//         ];
//       })
//     );
//   });
// };

// export function useCreateJournal() {
//   const queryClient = useQueryClient();
//   const graphqlClient = useGraphqlClient();
//   const queryKey = listJournalsQueryKey().slice(0, -1) as QueryKey;

//   return useMutation({
//     async mutationFn(variables: CreateJournalMutationVariables) {
//       const response = await graphqlClient.graphql({
//         query: CreateJournal,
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
//       const newJournal: ListJournalItem = {
//         ...variables.input!,
//         id: v4(),
//         _version: 0,
//       };
//       addJournalToQueryData(queryClient, previousJournals, newJournal);
//       return { previousJournals };
//     },
//     onError: (error, newJournal, context) => {
//       console.error('Error creating journal: ', error, newJournal);
//       context?.previousJournals.forEach(([queryKey, journalData]) => {
//         queryClient.setQueryData(queryKey, journalData);
//       });
//     },
//     onSuccess: (data, _, context) => {
//       const newJournal = data.journal;
//       if (!newJournal) return;
//       addJournalToQueryData(queryClient, context.previousJournals, newJournal);
//     },
//   });
// }
