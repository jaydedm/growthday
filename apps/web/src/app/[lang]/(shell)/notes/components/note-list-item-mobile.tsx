'use client';

import dayjs from 'dayjs';
import { RenderHTML } from '@/libs/editor/html';
import { useEffect } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { useUpdateNote } from '../api/update';
import { useDebounceCallback } from 'usehooks-ts';
import { NoteEditor } from './note-editor';
import { NoteItem } from '../types';
import { NoteHeaderMobile } from './note-header-mobile';

export type NoteListItemProps = {
  note: NoteItem;
  selected: boolean;
  onClick: () => void;
};

export function NoteListItemMobile({
  note,
  selected,
  onClick
}: NoteListItemProps) {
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
      <NoteHeaderMobile note={note} />

      {selected ? (
        <Box data-testid="note-editor-container" sx={{ mt: 1 }}>
          <NoteEditor value={note?.content} onChange={handleChange} />
        </Box>
      ) : (
        <Box
          data-testid="note-preview-container"
          sx={{ mt: 1 }}
          onClick={() => onClick()}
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
