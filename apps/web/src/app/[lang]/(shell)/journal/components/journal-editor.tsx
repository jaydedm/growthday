import { Editor } from '@/libs/editor';
import { EDITOR_MAX_LENGTH } from '@/libs/editor/utils';
import { useLingui } from '@lingui/react';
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
      autoExpandToolbar={hasMultiplePrompts}
      autoHidePlaceholder={hasMultiplePrompts}
      autoHideToolbar={hasMultiplePrompts}
      maxLength={Math.floor(EDITOR_MAX_LENGTH / promptCount)}
      minRows={hasMultiplePrompts ? 2 : 3}
      placeholder={i18n.t({
        id: 'journal.editorPlaceholder',
        message: 'Write your thoughts...'
      })}
      enablePrivacy
      {...editorProps}
    />
  );
}
