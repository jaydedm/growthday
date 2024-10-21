'use client';

import { NoteEditor } from './note-editor';
import { useUpdateNote } from '@/api/notes/update';
import { RenderHTML } from '@/libs/editor/html';
import { EditorRef } from '@/libs/editor/types';
import { noteStore } from '@/stores/note-store';
import { Trans } from '@lingui/macro';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import dayjs from 'dayjs';
import timezone from 'dayjs/plugin/timezone';
import utc from 'dayjs/plugin/utc';
import { useEffect, useRef } from 'react';
import { useDebounceCallback } from 'usehooks-ts';
import { NoteHeaderMobile } from './note-header-mobile';
import {
  NotePinnedState,
  EntityType,
  NoteParentType,
} from '@/__generated__/API';
import { NoteItem } from '@/api/notes/types';
dayjs.extend(utc);
dayjs.extend(timezone);

export type NoteListItemProps = {
  note: NoteItem;
};

export function NoteListItemMobile({ note }: NoteListItemProps) {
  const editorRef = useRef<EditorRef>(null);
  const { mutateAsync: updateNote } = useUpdateNote();
  const selected = noteStore.use.selected();
  const contentValid = noteStore.use.selectedContentValid();

  const handleChange = async (content: string) => {
    noteStore.set.selected(undefined);
    if (contentValid) {
      await updateNote({
        ...note,
        content,
        entityType: note.entityType as EntityType,
        parentType: note.parentType as NoteParentType,
        pinnedState: note.pinnedState as NotePinnedState
      });
    }
  };

  const handleChangeDebounced = useDebounceCallback(async (content) => {
    if (contentValid) {
      await updateNote({
        ...note,
        content,
        entityType: note.entityType as EntityType,
        parentType: note.parentType as NoteParentType,
        pinnedState: note.pinnedState as NotePinnedState
      });
    }
  }, 1000);

  useEffect(() => () => handleChangeDebounced.flush(), [handleChangeDebounced]);

  return (
    <Box sx={{ p: 2 }}>
      <NoteHeaderMobile note={note} />

      {selected?.entityId === note.entityId ? (
        <Box data-testid="note-editor-container" sx={{ mt: 1 }}>
          <NoteEditor
            editorRef={editorRef}
            value={note.content}
            onChange={handleChangeDebounced}
          />
          <Box
            display="flex"
            flexGrow={1}
            flexDirection="row"
            justifyContent="flex-end"
            sx={{ mt: 1 }}
          >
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
          {dayjs.tz(note.createdAt as any).format('MMMM D, YYYY')}
        </Typography>
      </Box>
    </Box>
  );
}
