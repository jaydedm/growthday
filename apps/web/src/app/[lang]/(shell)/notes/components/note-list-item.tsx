'use client';

import { useRef, useEffect, LegacyRef } from 'react';
import { MDXEditorMethods } from '@mdxeditor/editor';
import Box from '@mui/material/Box';
import { useUpdateNote } from '../api/update';
import { useDebounceCallback } from 'usehooks-ts';
import { NoteEditor } from './note-editor';
import { Markdown } from '@/components/markdown';
import sanitize from 'sanitize-html';
import { NoteItem } from '../types';
import { NoteHeader } from './note-header';

export type NoteListItemProps = {
  note: NoteItem;
  selected: boolean;
  onClick: () => void;
};

export function NoteListItem({ note, selected, onClick }: NoteListItemProps) {
  const editorRef = useRef<MDXEditorMethods>();
  const { mutateAsync: updateNote } = useUpdateNote();

  const handleChange = useDebounceCallback(async (content) => {
    try {
      await updateNote({
        ...note,
        content,
        owner: note.owner!,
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
          <NoteEditor
            editorRef={editorRef as LegacyRef<MDXEditorMethods>}
            value={note?.content}
            onChange={handleChange}
            containerSx={{ minHeight: 'auto', maxHeight: 'auto' }}
          />
        </Box>
      ) : (
        <Box
          data-testid="note-preview-container"
          sx={{ mt: 1, p: 2 }}
          onClick={() => onClick()}
        >
          <Markdown sx={{ minHeight: '50px' }}>
            {sanitize(note.content)}
          </Markdown>
        </Box>
      )}

    </Box>
  );
}
