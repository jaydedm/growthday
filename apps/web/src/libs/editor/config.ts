import { Blockquote } from '@tiptap/extension-blockquote';
import { Bold } from '@tiptap/extension-bold';
import { BulletList } from '@tiptap/extension-bullet-list';
import { Code } from '@tiptap/extension-code';
import { CodeBlock } from '@tiptap/extension-code-block';
import { Document } from '@tiptap/extension-document';
import { Dropcursor } from '@tiptap/extension-dropcursor';
import { Gapcursor } from '@tiptap/extension-gapcursor';
import { HardBreak } from '@tiptap/extension-hard-break';
import { Heading } from '@tiptap/extension-heading';
import { History } from '@tiptap/extension-history';
import { HorizontalRule } from '@tiptap/extension-horizontal-rule';
import { Image } from '@tiptap/extension-image';
import { Italic } from '@tiptap/extension-italic';
import { Link } from '@tiptap/extension-link';
import { ListItem } from '@tiptap/extension-list-item';
import { OrderedList } from '@tiptap/extension-ordered-list';
import { Paragraph } from '@tiptap/extension-paragraph';
import { Strike } from '@tiptap/extension-strike';
import { Subscript } from '@tiptap/extension-subscript';
import { Superscript } from '@tiptap/extension-superscript';
import { Text } from '@tiptap/extension-text';
import { Underline } from '@tiptap/extension-underline';
import { LinkBubbleMenuHandler } from 'mui-tiptap';
import { Editor, Extension } from '@tiptap/core';

export const SubmitShortcut = Extension.create({
  name: 'submitShortcut',
  addKeyboardShortcuts() {
    return {
      'Mod-Enter': () => {
        this.options.onSubmit(this.editor);
        return true;
      }
    };
  },
  addOptions() {
    return {
      onSubmit: (editor: Editor) => {}
    };
  }
});

export const EscapeShortcut = Extension.create({
  name: 'EscapeShortcut',
  addKeyboardShortcuts() {
    return {
      Escape: () => {
        this.options.onEscape(this.editor);
        return true;
      }
    };
  },
  addOptions() {
    return {
      onEscape: (editor: Editor) => {}
    };
  }
});

export const extensions = [
  // Blockquote must come after Bold, since we want the "Cmd+B" shortcut to
  // have lower precedence than the Blockquote "Cmd+Shift+B" shortcut.
  Bold,
  Blockquote,
  BulletList,
  Code,
  CodeBlock,
  Document,
  Dropcursor,
  Gapcursor,
  HardBreak,
  Heading.configure({
    levels: [1, 2, 3]
  }),
  History,
  HorizontalRule,
  Image,
  Italic,
  Link.extend({
    inclusive: true
  }).configure({
    autolink: true,
    linkOnPaste: true,
    openOnClick: 'whenNotEditable',
    defaultProtocol: 'https'
  }),
  ListItem,
  OrderedList,
  Paragraph,
  Strike,
  Subscript,
  Superscript,
  Text,
  Underline,

  LinkBubbleMenuHandler
];
