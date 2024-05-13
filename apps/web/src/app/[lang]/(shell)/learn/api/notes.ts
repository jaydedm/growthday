'use client';

import { EntityType } from '@/API';
import { useGraphqlClient } from '@/utils/amplify-utils-client';
import { createQueryKey } from '@/utils/create-query-key';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import dottie from 'dottie';
import { produce } from 'immer';
import compact from 'lodash-es/compact';
import { v4 } from 'uuid';
import {
  CreateNote,
  CreateNoteMutationVariables,
} from '../graphql/mutations/create-note.generated';
import {
  DeleteNote,
  DeleteNoteMutationVariables,
} from '../graphql/mutations/delete-note.generated';
import {
  UpdateNote,
  UpdateNoteMutationVariables,
} from '../graphql/mutations/update-note.generated';
import { ListNotesByParentId } from '../graphql/queries/list-notes-by-parent-id.generated';
import {
  ListNotes,
  ListNotesQuery,
} from '../graphql/queries/list-notes.generated';

export function useListNoteQuery(entityId: string, parentReferenceId?: string) {
  const variables = {
    entityId: parentReferenceId || entityId,
  };
  const query = parentReferenceId ? ListNotesByParentId : ListNotes;
  const queryKey = createQueryKey(query, variables);
  const graphqlClient = useGraphqlClient();

  return useQuery({
    queryKey,
    async queryFn() {
      const response = await graphqlClient.graphql({
        query,
        variables,
      });
      if (response.errors?.length) {
        throw response.errors;
      }
      return response.data;
    },
    select: (data) => compact(data.notes?.items),
  });
}

export function useCreateNoteMutation(
  entityId: string,
  entityType: EntityType,
  parentReferenceId?: string
) {
  const queryClient = useQueryClient();
  const queryKey = createQueryKey(
    parentReferenceId ? ListNotesByParentId : ListNotes,
    { entityId: parentReferenceId || entityId }
  );

  const graphqlClient = useGraphqlClient();

  return useMutation({
    async mutationFn(variables: CreateNoteMutationVariables) {
      const response = await graphqlClient.graphql({
        query: CreateNote,
        variables: {
          input: {
            entityId,
            entityType,
            parentReferenceId: parentReferenceId || entityId,
            ...variables.input,
          },
        },
      });
      if (response.errors?.length) {
        throw response.errors;
      }
      return response.data;
    },
    onMutate: async (variables) => {
      await queryClient.cancelQueries({ queryKey });
      const previousNotes = queryClient.getQueryData<ListNotesQuery>(queryKey);

      queryClient.setQueryData<ListNotesQuery>(queryKey, (old) =>
        // immer returns new object while letting us mutate a draft
        produce(old ?? {}, (draft) => {
          // set object structure if not exists
          dottie.set(draft, 'notes.items', draft?.notes?.items ?? []);
          draft.notes?.items.push({
            entityId,
            parentReferenceId: parentReferenceId || entityId,
            ...variables.input!,
            id: v4(),
            createdAt: new Date().toISOString(),
            _version: 1,
          });
        })
      );

      return { previousNotes };
    },
    onError: (error, newNote, context) => {
      console.error('Error saving record: ', error, newNote);
      queryClient.setQueryData(queryKey, context?.previousNotes);
    },
    onSuccess: (data, _, context) => {
      const newNote = data?.note;
      if (newNote) {
        queryClient.setQueryData(
          queryKey,
          // immer returns new object while letting us mutate a draft
          produce(context?.previousNotes ?? {}, (draft) => {
            dottie.set(draft, 'notes.items', draft?.notes?.items ?? []);
            draft.notes?.items.push(newNote);
          })
        );
      }
    },
  });
}

export function useUpdateNoteMutation(
  entityId: string,
  parentReferenceId?: string
) {
  const queryClient = useQueryClient();
  const queryKey = createQueryKey(
    parentReferenceId ? ListNotesByParentId : ListNotes,
    { entityId: parentReferenceId || entityId }
  );

  const graphqlClient = useGraphqlClient();

  return useMutation({
    async mutationFn(variables: UpdateNoteMutationVariables) {
      const response = await graphqlClient.graphql({
        query: UpdateNote,
        variables: {
          input: {
            entityId,
            parentReferenceId: parentReferenceId || entityId,
            ...variables.input,
          },
        },
      });
      if (response.errors?.length) {
        throw response.errors;
      }
      return response.data;
    },
    onMutate: async (variables) => {
      await queryClient.cancelQueries({ queryKey });
      const previousNotes = queryClient.getQueryData<ListNotesQuery>(queryKey);

      queryClient.setQueryData<ListNotesQuery>(queryKey, (old) =>
        // immer returns new object while letting us mutate a draft
        produce(old ?? {}, (draft) => {
          // set object structure if not exists
          dottie.set(draft, 'notes.items', draft?.notes?.items ?? []);
          draft.notes?.items.forEach((item) => {
            if (item && item.id === variables.input?.id) {
              item.content = variables.input.content ?? '';
              item.entityPosition = variables.input.entityPosition ?? 0;
              item._version++;
            }
          });
        })
      );

      return { previousNotes };
    },
    onError: (error, updatedNote, context) => {
      console.error('Error updating record: ', error, updatedNote);
      queryClient.setQueryData(queryKey, context?.previousNotes);
    },
  });
}

export function useDeleteNoteMutation(
  id: string,
  _version: number,
  entityId: string,
  parentEntityId?: string
) {
  const queryClient = useQueryClient();
  const queryKey = createQueryKey(
    parentEntityId ? ListNotesByParentId : ListNotes,
    { entityId: parentEntityId || entityId }
  );

  const graphqlClient = useGraphqlClient();

  return useMutation({
    async mutationFn(variables: DeleteNoteMutationVariables) {
      const response = await graphqlClient.graphql({
        query: DeleteNote,
        variables: {
          input: {
            // @ts-ignore
            id,
            _version,
            ...variables.input,
          },
        },
      });
      if (response.errors?.length) {
        throw response.errors;
      }
      return response.data;
    },
    onMutate: async (variables) => {
      await queryClient.cancelQueries({ queryKey });
      const previousNotes = queryClient.getQueryData<ListNotesQuery>(queryKey);

      queryClient.setQueryData<ListNotesQuery>(queryKey, (old) =>
        // immer returns new object while letting us mutate a draft
        produce(old ?? {}, (draft) => {
          // set object structure if not exists
          dottie.set(draft, 'notes.items', draft?.notes?.items ?? []);
          draft.notes!.items = draft.notes!.items.filter(
            (item) => item?.id !== variables.input?.id
          );
        })
      );

      return { previousNotes };
    },
    onError: (error, deletedNote, context) => {
      console.error('Error deleting record: ', error, deletedNote);
      queryClient.setQueryData(queryKey, context?.previousNotes);
    },
  });
}
