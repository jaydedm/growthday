'use client';
import { useEffect, useRef } from 'react';
import { Trans } from '@lingui/macro';
import { useDebounceCallback } from 'usehooks-ts';
import {
  NotePinnedState,
  EntityType,
  NoteParentType
} from '@/__generated__/API';
import { NoteItem } from '@/api/notes/types';
import { EditorRef } from '@/libs/editor/types';
import { useTheme } from '@mui/material/styles';
import useMediaQuery from '@mui/material/useMediaQuery';
import { Box, Button, Typography } from '@mui/material';
import { NoteEditor } from './note-editor';
import { NoteHeader } from './note-header';
import { ReadMore } from '@/components/read-more';
import { RenderHTML } from '@/libs/editor/html';
import { useUpdateNote } from '@/api/notes/update';
import { noteStore } from '@/stores/note-store';
import dayjs from 'dayjs';
import timezone from 'dayjs/plugin/timezone';
import utc from 'dayjs/plugin/utc';
dayjs.extend(utc);
dayjs.extend(timezone);

export type NoteListItemProps = {
  note: NoteItem;
};

export function NoteListItem({ note }: NoteListItemProps) {
  const theme = useTheme();
  const isSmall = useMediaQuery(theme.breakpoints.down('md'));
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

  const isSelected = selected?.entityId === note.entityId;

  useEffect(() => () => handleChangeDebounced.flush(), [handleChangeDebounced]);

  return (
    <Box sx={{ p: 2 }}>
      <NoteHeader note={note} />
      {isSelected ? (
        <Box sx={{ mt: 1 }}>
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
        <ReadMore
          sx={{ mt: 1, px: 2 }}
          lines={4}
          data-testid="note-preview-container"
          onClick={() => noteStore.set.selected(note)}
        >
          <RenderHTML enablePrivacy sx={{ minHeight: '50px' }}>
            {note.content}
          </RenderHTML>
        </ReadMore>
      )}
      {isSmall && (
        <Box sx={{ mt: 1 }}>
          <Typography
            component="span"
            sx={{ fontSize: '12px', lineHeight: '16px' }}
          >
            {dayjs
              .utc(note.createdAt as any)
              .tz()
              .format('MMMM D, YYYY')}
          </Typography>
        </Box>
      )}
    </Box>
  );
}
