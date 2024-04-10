'use client';

import { generateClient } from 'aws-amplify/api';
import { useMutation } from '@tanstack/react-query';
import { NoteInputVars } from '../types';
import { CreateNote } from '../graphql/create-note.generated';
import { UpdateNote } from '../graphql/update-note.generated';
import { DeleteNote } from '../graphql/delete-note.generated';
import { getQueryClient } from '@/utils/get-query-client';
import { Note } from '@/API';

export function useNote() {
  const client = generateClient();
  const queryClient = getQueryClient();

  const createNoteMutation = useMutation({
    mutationFn: async ({ noteMediaId, content, mediaTime }: NoteInputVars) => {
      const res = await client.graphql({
        query: CreateNote,
        variables: { noteMediaId, content, mediaTime }
      });
      const newNote = res?.data?.createNote;
      return newNote;
    },
    onMutate: async (newNote) => {
      await queryClient.cancelQueries({ queryKey: ['notes'] });
      const previousNotes = queryClient.getQueryData(['notes']);
      if (previousNotes) {
        queryClient.setQueryData(['notes'], (old: Note[]) => [...old, newNote]);
      }
      return { previousNotes };
    },
    onError: (err, newNote, context) => {
      console.error('Error saving record: ', err, newNote);
      if (context?.previousNotes) {
        queryClient.setQueryData(['notes'], context.previousNotes);
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['notes'] });
    }
  });


  const updateNoteMutation = useMutation({
    mutationFn: async ({ id, content, mediaTime }: { id: string; content: string; mediaTime: number }) => {
      const res = await client.graphql({ query: UpdateNote, variables: { id, content, mediaTime } });
      const updatedNote = res?.data?.updateNote;
      return updatedNote;
    },
    onMutate: async (updatedNote) => {
      await queryClient.cancelQueries({ queryKey: ['notes'] });
      const previousNotes = queryClient.getQueryData<Note[]>(['notes']);
      if (previousNotes) {
        const updatedNotes = previousNotes.map(note => note!.id === updatedNote.id ? updatedNote : note);
        queryClient.setQueryData(['notes'], updatedNotes);
      }
      return { previousNotes }
    },
    onError: (err, updatedNote, context) => {
      console.error('Error updating record: ', err, updatedNote);
      if (context?.previousNotes) {
        queryClient.setQueryData(['notes'], context.previousNotes);
      }
    },
    onSettled: (updatedNote) => {
      if (updatedNote) {
        queryClient.invalidateQueries({ queryKey: ['notes'] });
      }
    }
  });

  const deleteNoteMutation = useMutation({
    mutationFn: async ({ id }: { id: string; }) => {
      const res = await client.graphql({ query: DeleteNote, variables: { id } });
      const deletedNote = res?.data?.deleteNote;
      return deletedNote;
    },
    onMutate: async (deletedNote) => {
      await queryClient.cancelQueries({ queryKey: ['notes'] });
      const previousNotes = queryClient.getQueryData<Note[]>(['notes']);
      if (previousNotes) {
        const updatedNotes = previousNotes.filter(note => note!.id !== deletedNote.id);
        queryClient.setQueryData(['notes'], updatedNotes);
      }
      return { previousNotes }
    },
    onError: (err, deletedNote, context) => {
      console.error('Error deleting record: ', err, deletedNote);
      if (context?.previousNotes) {
        queryClient.setQueryData(['notes'], context.previousNotes);
      }
    },
    onSettled: (deletedNote) => {
      if (deletedNote) {
        queryClient.invalidateQueries({ queryKey: ['notes'] });
      }
    }
  });

  return { createNoteMutation, updateNoteMutation, deleteNoteMutation }
}
