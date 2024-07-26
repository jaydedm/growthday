import { styled } from '@mui/material/styles';
import { RichTextEditor, RichTextEditorProps } from 'mui-tiptap';

export const RichTextEditorStyled = styled(RichTextEditor)<RichTextEditorProps>(
  ({ theme }) => ({
    display: 'flex',
    flexDirection: 'column-reverse',
    backgroundColor: theme.palette.background.default,
    borderRadius: theme.shape.borderRadius,
    padding: 0,
    minHeight: 'inherit',
    maxHeight: 'inherit',
    height: 'inherit',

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
      borderColor: theme.palette.divider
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
  })
);
