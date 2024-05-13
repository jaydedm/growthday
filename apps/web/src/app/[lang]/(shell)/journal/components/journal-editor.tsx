'use client';

import { MarkdownEditor } from '@/components/markdown-editor';
import { useLingui } from '@lingui/react';
import { MDXEditorMethods } from '@mdxeditor/editor';
import Box from '@mui/material/Box';
import { LegacyRef } from 'react';

export type JournalEditorProps = {
  value?: string;
  onChange?: (value: string) => void;
  readOnly?: boolean;
  editorRef?: LegacyRef<MDXEditorMethods>;
  autoFocus?: boolean;
};

export function JournalEditor({
  value,
  onChange,
  readOnly,
  editorRef,
  autoFocus,
}: JournalEditorProps) {
  const { i18n } = useLingui();

  return (
    <Box
      sx={{
        border: '1px solid',
        borderColor: 'divider',
        backgroundColor: 'background.default',
        borderRadius: 1,
        '.mdxeditor-content': {
          minHeight: 120,
          maxHeight: 320,
          overflow: 'auto',
        },
      }}
    >
      <MarkdownEditor
        ref={editorRef}
        autoFocus={autoFocus}
        readOnly={readOnly}
        placeholder={i18n.t({
          id: 'journal.createPlaceholder',
          message: 'Write your thoughts...',
        })}
        markdown={value ?? ''}
        onChange={onChange}
      />
    </Box>
  );
}
