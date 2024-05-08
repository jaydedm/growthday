'use client';

import { CreateNoteInput, EntityType, UpdateNoteInput } from '@/API';
import { compact } from '@/utils/compact';
import { createQueryKey } from '@/utils/create-query-key';
import { useQueryClient } from '@tanstack/react-query';
import dottie from 'dottie';
import { produce } from 'immer';
import { v4 } from 'uuid';
import { CreateNote } from '../graphql/mutations/create-note.generated';
import { UpdateNote } from '../graphql/mutations/update-note.generated';
import { DeleteNote } from '../graphql/mutations/delete-note.generated';
import { ListNotesByParentId } from '../graphql/queries/list-notes-by-parent-id.generated';
import {
  ListNotes,
  ListNotesQuery,
} from '../graphql/queries/list-notes.generated';
import {
  useGraphqlQuery,
  useGraphqlMutation,
} from '@/utils/react-query-client';

export function useListNoteQuery(entityId: string, parentReferenceId?: string) {
  return useGraphqlQuery(
    parentReferenceId ? ListNotesByParentId : ListNotes,
    { entityId: parentReferenceId || entityId },
    {
      select: (data) =>
        compact(data.notes?.items).sort((a: any, b: any) => {
          if ((a.mediaTime ?? 0) < (b.mediaTime ?? 0)) return -1;
          if ((a.mediaTime ?? 0) > (b.mediaTime ?? 0)) return 1;
          return 0;
        }),
    }
  );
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

  return useGraphqlMutation(
    CreateNote,
    {
      input: {
        entityId,
        entityType,
        parentReferenceId: parentReferenceId || entityId,
      } as CreateNoteInput,
    },
    {
      onMutate: async (variables) => {
        await queryClient.cancelQueries({ queryKey });
        const previousNotes =
          queryClient.getQueryData<ListNotesQuery>(queryKey);

        queryClient.setQueryData<ListNotesQuery>(queryKey, (old) =>
          // immer returns new object while letting us mutate a draft
          produce(old ?? {}, (draft) => {
            // set object structure if not exists
            dottie.set(draft, 'notes.items', draft?.notes?.items ?? []);
            draft.notes?.items.push({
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
      onSettled: (data, _, __, context) => {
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
    }
  );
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

  return useGraphqlMutation(
    UpdateNote,
    {
      input: {
        entityId,
        parentReferenceId: parentReferenceId || entityId,
      } as UpdateNoteInput,
    },
    {
      onMutate: async (variables) => {
        await queryClient.cancelQueries({ queryKey });
        const previousNotes =
          queryClient.getQueryData<ListNotesQuery>(queryKey);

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
    }
  );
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
  return useGraphqlMutation(
    DeleteNote,
    { input: { id, _version } },
    {
      onMutate: async (variables) => {
        await queryClient.cancelQueries({ queryKey });
        const previousNotes =
          queryClient.getQueryData<ListNotesQuery>(queryKey);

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
      onError: (error, updatedNote, context) => {
        console.error('Error deleting record: ', error, updatedNote);
        queryClient.setQueryData(queryKey, context?.previousNotes);
      },
    }
  );
}
