import { Theme } from '@mui/material';
import { MUIStyledCommonProps } from '@mui/system';
import { Editor as TipTapEditor } from '@tiptap/core';
import {
  LinkBubbleMenuProps,
  RichTextEditorProps,
  type RichTextEditorRef
} from 'mui-tiptap';
import { ForwardedRef, MutableRefObject, ReactNode, Ref } from 'react';

export type EditorProps = Partial<RichTextEditorProps> &
  MUIStyledCommonProps<Theme> & {
    placeholder?: string;
    LinkBubbleMenuProps?: LinkBubbleMenuProps;
    editorRef?:
      | ForwardedRef<RichTextEditorRef>
      | Ref<RichTextEditorRef>
      | MutableRefObject<RichTextEditorRef>;
    onChange?: (content: string, editor: TipTapEditor) => void;
    onSubmit?: (content: string, editor: TipTapEditor) => void;
    onEscape?: (editor: TipTapEditor) => void;
    onValidate?: (params: {
      isValid: boolean;
      length: number;
      maxLength: number;
    }) => void;
    maxLength?: number;
    error?: ReactNode;
    autoHideToolbar?: boolean;
    autoHidePlaceholder?: boolean;
    autoExpandToolbar?: boolean;
    noBorder?: boolean;
    maxRows?: number;
    minRows?: number;
    enablePrivacy?: boolean;
  };

export type EditorRef = RichTextEditorRef;
