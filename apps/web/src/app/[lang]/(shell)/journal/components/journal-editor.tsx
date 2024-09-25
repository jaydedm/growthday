import { Editor } from '@/libs/editor';
import { EDITOR_MAX_LENGTH } from '@/libs/editor/utils';
import { useLingui } from '@lingui/react';
import { styled } from '@mui/material/styles';
import { ComponentProps } from 'react';

export type JournalEditorProps = ComponentProps<typeof Editor> & {
  promptCount: number;
};

export function JournalEditor({
  promptCount,
  ...editorProps
}: JournalEditorProps) {
  const { i18n } = useLingui();
  const hasMultiplePrompts = promptCount > 1;
  return (
    <Editor
      autohideToolbar={hasMultiplePrompts}
      maxLength={Math.floor(EDITOR_MAX_LENGTH / promptCount)}
      minRows={hasMultiplePrompts ? 2 : 4}
      placeholder={i18n.t({
        id: 'journal.editorPlaceholder',
        message: 'Write your thoughts...'
      })}
      {...editorProps}
    />
  );
}
