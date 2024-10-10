'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { useResizeObserver } from 'usehooks-ts';
import { EditorRef } from '@/libs/editor/types';
import { Trans } from '@lingui/macro';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Skeleton from '@mui/material/Skeleton';
import { RenderHTML } from '@/libs/editor/html';
import { useUpdateNote } from '@/api/notes/update';
import { useDebounceCallback } from 'usehooks-ts';
import { NoteEditor } from './note-editor';
import { NoteItem } from '@/api/notes/types';
import { NoteHeader } from './note-header';
import { noteStore } from '@/stores/note-store';
import { EntityType, NoteParentType } from '@/__generated__/API';
import { useGetNoteContent } from '@/api/notes/get';

export type NoteListItemProps = {
  note: NoteItem;
};

export function NoteListItem({ note }: NoteListItemProps) {
  const editorContainerRef = useRef<HTMLDivElement>(null);
  const editorRef = useRef<EditorRef>(null);
  const [isExpanded, setIsExpanded] = useState(false);
  const [fullHeight, setFullHeight] = useState<number | undefined>(undefined);
  const { mutateAsync: updateNote } = useUpdateNote();
  const selected = noteStore.use.selected();
  const contentValid = noteStore.use.selectedContentValid();
  const { data: noteContent, isLoading } = useGetNoteContent({ id: note.id });

  const { height: noteHeight = 0 } = useResizeObserver({
    ref: editorContainerRef,
    box: 'border-box'
  });

  const handleChange = async (content: string) => {
    noteStore.set.selected(undefined);
    if (contentValid) {
      await updateNote({
        input: {
          ...note,
          content,
          owner: note.owner,
          entityType: note.entityType as EntityType,
          parentType: note.parentType as NoteParentType
        }
      });
    }
  };

  const handleChangeDebounced = useDebounceCallback(async (content) => {
    if (contentValid) {
      await updateNote({
        input: {
          ...note,
          content,
          owner: note.owner!,
          entityType: note.entityType as EntityType,
          parentType: note.parentType as NoteParentType
        }
      });
    }
  }, 1000);

  const toggleHeight = () => {
    setIsExpanded(!isExpanded);
  };

  const isSelected = selected?.id === note.id;

  const setInitialFullNoteHeight = useCallback(() => {
    if (!isExpanded && !fullHeight && noteHeight > 300) {
      setFullHeight(noteHeight);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [noteHeight]);

  useEffect(() => {
    setInitialFullNoteHeight();
  }, [setInitialFullNoteHeight]);

  useEffect(() => () => handleChangeDebounced.flush(), [handleChangeDebounced]);

  return (
    <Box sx={{ p: 2 }}>
      <NoteHeader note={note} />

      {isSelected ? (
        <Box sx={{ mt: 1 }}>
          <NoteEditor
            editorRef={editorRef}
            value={noteContent}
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
          ref={editorContainerRef}
          sx={{
            maxHeight: fullHeight
              ? isExpanded
                ? fullHeight
                : '100px'
              : 'auto',
            overflow: 'hidden'
          }}
        >
          <Box
            data-testid="note-preview-container"
            sx={{ mt: 1, px: 2 }}
            onClick={() => noteStore.set.selected(note)}
          >
            {isLoading ? (
              <Skeleton variant="text" />
            ) : (
              <RenderHTML sx={{ minHeight: '50px' }}>{noteContent}</RenderHTML>
            )}
          </Box>
        </Box>
      )}
      {!isSelected && fullHeight && (
        <Box display="flex" flexGrow={1} justifyContent="flex-end">
          <Button variant="text" onClick={toggleHeight}>
            {isExpanded ? (
              <Trans id="notes.show-less">Show Less</Trans>
            ) : (
              <Trans id="notes.show-more">Show More</Trans>
            )}
          </Button>
        </Box>
      )}
    </Box>
  );
}
