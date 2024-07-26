'use client';

import dayjs from 'dayjs';
import { Trans } from '@lingui/macro';
import { RenderHTML } from '@/libs/editor/html';
import { useEffect } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import { useUpdateNote } from '../api/update';
import { useDebounceCallback } from 'usehooks-ts';
import { NoteEditor } from './note-editor';
import { NoteItem } from '../types';
import { NoteHeaderMobile } from './note-header-mobile';
import { noteStore } from '@/stores/note-store';

export type NoteListItemProps = {
  note: NoteItem;
};

export function NoteListItemMobile({
  note
}: NoteListItemProps) {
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
      <NoteHeaderMobile note={note} />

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
          sx={{ mt: 1 }}
          onClick={() => noteStore.set.selected(note)}
        >
          <RenderHTML sx={{ minHeight: '50px' }}>{note.content}</RenderHTML>
        </Box>
      )}
      <Box sx={{ mt: 1 }}>
        <Typography
          component="span"
          sx={{ fontSize: '12px', lineHeight: '16px' }}
        >
          {dayjs(note.createdAt as any).format('MMMM D, YYYY')}
        </Typography>
      </Box>
    </Box>
  );
}
