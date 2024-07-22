'use client';

import { Editor } from '@/libs/editor';
import { EditorRef } from '@/libs/editor/types';
import { useLingui } from '@lingui/react';
import { Ref } from 'react';

export type NoteEditorProps = {
  value?: string;
  onChange?: (value: string) => void;
  readOnly?: boolean;
  editorRef?: Ref<EditorRef>;
  autoFocus?: boolean;
  fill?: boolean;
};

export function NoteEditor({
  value,
  onChange,
  readOnly,
  editorRef,
  autoFocus,
  fill
}: NoteEditorProps) {
  const { i18n } = useLingui();

  return (
    <Editor
      ContainerProps={
        fill
          ? {
              minHeight: {
                xs: 'calc(100vh - 49px)',
                lg: 'calc(100vh - 112px)'
              },
              maxHeight: undefined
            }
          : {}
      }
      sx={
        fill
          ? {
              backgroundColor: 'transparent'
            }
          : {}
      }
      RichTextFieldProps={{ variant: 'standard' }}
      ref={editorRef}
      autofocus={autoFocus}
      editable={!readOnly}
      placeholder={i18n.t({
        id: 'notes.createPlaceholder',
        message: 'Write your personal notes...'
      })}
      content={value ?? ''}
      onChange={onChange}
    />
  );
}
