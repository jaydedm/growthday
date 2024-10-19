'use client';

import { NoteItem } from '@/api/notes/types';
import { useUpdateNote } from '@/api/notes/update';
import { ReadMore } from '@/components/read-more';
import { RenderHTML } from '@/libs/editor/html';
import { EditorRef } from '@/libs/editor/types';
import { noteStore } from '@/stores/note-store';
import { Trans } from '@lingui/macro';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import { useEffect, useRef } from 'react';
import { useDebounceCallback } from 'usehooks-ts';
import { NoteEditor } from './note-editor';
import { NoteHeader } from './note-header';

export type NoteListItemProps = {
  note: NoteItem;
};

export function NoteListItem({ note }: NoteListItemProps) {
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
      //     owner: note.owner,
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

  const isSelected = false; //selected?.id === note.id;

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
          data-testid="note-preview-container"
          maxHeight={300}
          onClick={() => noteStore.set.selected(note)}
        >
          <RenderHTML sx={{ minHeight: '50px' }}>{note.content}</RenderHTML>
        </ReadMore>
      )}
    </Box>
  );
}
