'use client';

import { Ref } from 'react';
import { Editor } from '@/libs/editor';
import { EditorRef } from '@/libs/editor/types';
import { noteStore } from '@/stores/note-store';
import { useLingui } from '@lingui/react';
import { FocusPosition } from '@tiptap/core';

export type NoteEditorProps = {
  value?: string;
  onChange?: (value: string) => void;
  readOnly?: boolean;
  editorRef?: Ref<EditorRef>;
  autoFocus?: FocusPosition;
  fill?: boolean;
};

export function NoteEditor({
  value,
  onChange,
  readOnly,
  editorRef,
  autoFocus = 'end',
  fill
}: NoteEditorProps) {
  const { i18n } = useLingui();
  const maxLength = 350000;
  const minHeight = {
    xs: 'calc(100vh - 49px)',
    lg: 'calc(100vh - 113px)'
  };
  return (
    <>
      <Editor
        enablePrivacy
        ContainerProps={{
          ...(fill
            ? {
                sx: {
                  minHeight,
                  '> div': {
                    minHeight,
                    '> div': {
                      borderRadius: '0',
                      height: 200
                    }
                  }
                }
              }
            : {})
        }}
        sx={
          fill
            ? {
                backgroundColor: 'background.paper'
              }
            : {}
        }
        ref={editorRef}
        autofocus={autoFocus}
        editable={!readOnly}
        placeholder={i18n.t({
          id: 'notes.createPlaceholder',
          message: 'Write your personal notes...'
        })}
        content={value ?? ''}
        onChange={onChange}
        maxLength={maxLength}
        onValidate={(params) =>
          noteStore.set.selectedContentValid(params.isValid)
        }
      />
    </>
  );
}
