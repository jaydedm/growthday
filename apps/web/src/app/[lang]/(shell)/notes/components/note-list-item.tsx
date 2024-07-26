'use client';

import { useEffect } from 'react';
import { Trans } from '@lingui/macro';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import { RenderHTML } from '@/libs/editor/html';
import { useUpdateNote } from '../api/update';
import { useDebounceCallback } from 'usehooks-ts';
import { NoteEditor } from './note-editor';
import { NoteItem } from '../types';
import { NoteHeader } from './note-header';
import { noteStore } from '@/stores/note-store';

export type NoteListItemProps = {
  note: NoteItem;
};

export function NoteListItem({ note }: NoteListItemProps) {
  const { mutateAsync: updateNote } = useUpdateNote();
  const selected = noteStore.use.selected();

  const handleChange = async (content: string) => {
    noteStore.set.selected(undefined);
    await updateNote({
      ...note,
      content,
      owner: note.owner!
    });
  }

  const handleChangeDebounced = useDebounceCallback(async (content) => {
    await updateNote({
      ...note,
      content,
      owner: note.owner!
    });
  }, 1000);

  useEffect(() => () => handleChangeDebounced.flush(), [handleChangeDebounced]);

  return (
    <Box sx={{ p: 2 }}>
      <NoteHeader note={note} />

      {selected?.id === note.id ? (
        <Box data-testid="note-editor-container" sx={{ mt: 1 }}>
          <NoteEditor value={note?.content} onChange={handleChangeDebounced} />
          <Box display="flex" flexGrow={1} flexDirection="row" justifyContent="flex-end" sx={{ mt: 1 }}>
            <Button
              variant="contained"
              onClick={() => handleChange(note.content)}
            >
              <Trans id="notes.submit">Submit</Trans>
            </Button>
          </Box>
        </Box>
      ) : (
        <Box
          data-testid="note-preview-container"
          sx={{ mt: 1, p: 2 }}
          onClick={() => noteStore.set.selected(note)}
        >
          <RenderHTML sx={{ minHeight: '50px' }}>{note.content}</RenderHTML>
        </Box>
      )}
    </Box>
  );
}
