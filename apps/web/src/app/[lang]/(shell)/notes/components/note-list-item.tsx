'use client';

import { RenderHTML } from '@/libs/editor/html';
import { useEffect } from 'react';
import Box from '@mui/material/Box';
import { useUpdateNote } from '../api/update';
import { useDebounceCallback } from 'usehooks-ts';
import { NoteEditor } from './note-editor';
import { NoteItem } from '../types';
import { NoteHeader } from './note-header';

export type NoteListItemProps = {
  note: NoteItem;
  selected: boolean;
  onClick: () => void;
};

export function NoteListItem({ note, selected, onClick }: NoteListItemProps) {
  const { mutateAsync: updateNote } = useUpdateNote();

  const handleChange = useDebounceCallback(async (content) => {
    try {
      await updateNote({
        ...note,
        content,
        owner: note.owner!
      });
    } catch (e) {
      console.log('update error: ', e);
    }
  }, 1000);

  useEffect(() => () => handleChange.flush(), [handleChange]);

  return (
    <Box sx={{ p: 2 }}>
      <NoteHeader note={note} />

      {selected ? (
        <Box data-testid="note-editor-container" sx={{ mt: 1 }}>
          <NoteEditor value={note?.content} onChange={handleChange} />
        </Box>
      ) : (
        <Box
          data-testid="note-preview-container"
          sx={{ mt: 1, p: 2 }}
          onClick={() => onClick()}
        >
          <RenderHTML sx={{ minHeight: '50px' }}>{note.content}</RenderHTML>
        </Box>
      )}
    </Box>
  );
}
