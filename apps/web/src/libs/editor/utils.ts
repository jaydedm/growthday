import type { Editor } from '@tiptap/core';
import sanitize from 'sanitize-html';

export const EDITOR_MAX_LENGTH = 350_000;

export function setEditorContent(
  editor: Editor | null | undefined,
  content: string = ''
) {
  if (editor) {
    queueMicrotask(() => {
      const currentSelection = editor.state.selection;
      editor
        .chain()
        .setContent(content)
        .setTextSelection(currentSelection)
        .run();
    });
  }
}

export function getEditorContent(editor: Editor | null | undefined) {
  if (editor) {
    const htmlContent = editor.getHTML();
    const textContent = editor.getText();

    return textContent.trim() ? sanitize(htmlContent) : '';
  }
  return '';
}
