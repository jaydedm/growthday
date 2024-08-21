import { Editor } from '@/libs/editor';
import { EDITOR_MAX_LENGTH } from '@/libs/editor/utils';
import { useLingui } from '@lingui/react';
import { styled } from '@mui/material/styles';
import { ComponentProps } from 'react';

export type JournalEditorProps = ComponentProps<typeof Editor> & {
  promptCount: number;
};

const StyledEditor = styled(Editor, {
  shouldForwardProp: (propName) => propName !== 'autohideToolbar'
})<{ autohideToolbar?: boolean }>(({ theme, autohideToolbar }) => ({
  ...(autohideToolbar
    ? {
        '.MuiTiptap-MenuBar-root': {
          opacity: 0,
          transition: theme.transitions.create('opacity'),
          visibility: 'hidden'
        },
        '&.MuiTiptap-FieldContainer-focused, &.Mui-popupOpen, &:focus-within': {
          '.MuiTiptap-MenuBar-root': {
            opacity: 1,
            visibility: 'visible'
          }
        }
      }
    : {})
}));

export function JournalEditor({
  promptCount,
  ...editorProps
}: JournalEditorProps) {
  const { i18n } = useLingui();
  const hasMultiplePrompts = promptCount > 1;
  return (
    <StyledEditor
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
