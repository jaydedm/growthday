'use client';

import { MarkdownEditor } from '@/components/markdown-editor';
import { useLingui } from '@lingui/react';
import { MDXEditorMethods } from '@mdxeditor/editor';
import Box from '@mui/material/Box';
import { LegacyRef } from 'react';

export type NoteEditorProps = {
  value?: string;
  onChange?: (value: string) => void;
  readOnly?: boolean;
  editorRef?: LegacyRef<MDXEditorMethods>;
  autoFocus?: boolean;
  containerSx?: any
};

export function NoteEditor({
  value,
  onChange,
  readOnly,
  editorRef,
  autoFocus,
  containerSx = {}
}: NoteEditorProps) {
  const { i18n } = useLingui();

  return (
    <Box
      sx={{
        '.mdxeditor-content': {
          minHeight: 'calc(100vh - 60px - 100px)',
          maxHeight: 'calc(100vh - 60px - 100px)',
          overflow: 'auto',
          ...containerSx,
        },
      }}
    >
      <MarkdownEditor
        ref={editorRef}
        autoFocus={autoFocus}
        readOnly={readOnly}
        placeholder={i18n.t({
          id: 'notes.createPlaceholder',
          message: 'Write your personal notes...',
        })}
        markdown={value ?? ''}
        onChange={onChange}
      />
    </Box>
  );
}
