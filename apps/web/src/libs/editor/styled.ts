import { styled } from '@mui/material/styles';
import { RichTextEditor, RichTextEditorProps } from 'mui-tiptap';

export const RichTextEditorStyled = styled(RichTextEditor, {
  shouldForwardProp: (propName) => propName !== 'error'
})<RichTextEditorProps & { error?: boolean }>(({ theme, error }) => ({
  display: 'flex',
  flexDirection: 'column-reverse',
  backgroundColor: theme.palette.background.default,
  borderRadius: theme.shape.borderRadius,
  padding: 0,
  minHeight: 'inherit',
  maxHeight: 'inherit',
  height: 'inherit',
  zIndex: 0,
  position: 'relative',

  '& .MuiTiptap-MenuBar-root': {
    borderBottom: 'none',
    boxShadow: `0 0.5px 0 0 ${theme.palette.divider} inset`,
    backgroundColor: 'transparent',
    flexShrink: 0,

    '& > div > div > div': { padding: 8 },

    '& .MuiTiptap-RichTextField-content': {
      overflowX: 'auto',
      '&  > div': {
        flexWrap: 'nowrap'
      }
    }
  },

  '& .MuiTiptap-FieldContainer-notchedOutline': {
    borderWidth: '0.5px',
    borderColor: error ? theme.palette.error.main : theme.palette.divider
  },

  '&.MuiTiptap-FieldContainer-focused': {
    '& .MuiTiptap-FieldContainer-notchedOutline': {
      borderColor: error ? theme.palette.error.main : theme.palette.primary.main
    }
  },

  '& .MuiTiptap-RichTextContent-root': {
    overflow: 'auto',
    padding: 12,
    flex: 1,
    flexDirection: 'column',
    display: 'flex',
    '& [contenteditable]': {
      flex: 1
    }
  },

  '& .MuiSelect-select': {
    width: 'auto'
  },

  '& .ProseMirror': {
    wordBreak: 'break-word'
  }
}));
