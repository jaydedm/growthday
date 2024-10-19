'use client';

import { NoteItem } from '@/api/notes/types';
import { useUpdateNote } from '@/api/notes/update';
import { RenderHTML } from '@/libs/editor/html';
import { EditorRef } from '@/libs/editor/types';
import { noteStore } from '@/stores/note-store';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import dayjs from 'dayjs';
import { useEffect, useRef } from 'react';
import { useDebounceCallback } from 'usehooks-ts';
import { NoteHeaderMobile } from './note-header-mobile';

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
      // await updateNote({
      //   input: {
      //     ...note,
      //     content,
      //     owner: note.owner!,
      //     entityType: note.entityType as EntityType,
      //     parentType: note.parentType as NoteParentType
      //   }
      // });
    }
  };

  const handleChangeDebounced = useDebounceCallback(async (content) => {
    if (contentValid) {
      // await updateNote({
      //   input: {
      //     ...note,
      //     content,
      //     owner: note.owner!,
      //     entityType: note.entityType as EntityType,
      //     parentType: note.parentType as NoteParentType
      //   }
      // });
    }
  }, 1000);

  useEffect(() => () => handleChangeDebounced.flush(), [handleChangeDebounced]);

  return (
    <Box sx={{ p: 2 }}>
      <NoteHeaderMobile note={note} />

      {/* {selected?.id === note.id ? (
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
      ) : ( */}
      <Box
        data-testid="note-preview-container"
        sx={{ mt: 1 }}
        onClick={() => noteStore.set.selected(note)}
      >
        <RenderHTML sx={{ minHeight: '50px' }}>{note.content}</RenderHTML>
      </Box>
      {/* )} */}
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
