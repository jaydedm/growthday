import type { Editor } from '@tiptap/core';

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
