'use client';

import { Editor } from '@/libs/editor';
import { EditorRef } from '@/libs/editor/types';
import { useLingui } from '@lingui/react';
import { Ref } from 'react';

export type JournalEditorProps = {
  value?: string;
  onChange?: (value: string) => void;
  onSubmit?: (value: string) => void;
  readOnly?: boolean;
  editorRef?: Ref<EditorRef>;
  autoFocus?: boolean;
  size?: 'medium' | 'small';
};

export function JournalEditor({
  value,
  onChange,
  onSubmit,
  readOnly,
  editorRef,
  autoFocus,
  size
}: JournalEditorProps) {
  const { i18n } = useLingui();

  return (
    <Editor
      minRows={size === 'small' ? 2 : 4}
      autofocus={autoFocus}
      editorRef={editorRef}
      editable={!readOnly}
      onChange={onChange}
      onSubmit={onSubmit}
      content={value}
      placeholder={i18n.t({
        id: 'journal.createPlaceholder',
        message: 'Write your thoughts...'
      })}
    />
  );
}
