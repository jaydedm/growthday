import { outlinedInputClasses } from '@mui/material/OutlinedInput';
import { svgIconClasses } from '@mui/material/SvgIcon';
import { styled, Theme } from '@mui/material/styles';
import { RichTextEditor, RichTextEditorProps } from 'mui-tiptap';

export const LINE_HEIGHT = 24;
export const TOOLBAR_HEIGHT = 38;
export const EXTRA_PADDING = 12;

const commonTransitions = (theme: Theme, ...properties: string[]) => ({
  transition: theme.transitions.create(properties, {
    duration: theme.transitions.duration.shortest
  })
});

const hiddenState = {
  visibility: 'hidden',
  opacity: 0
};

const focusedState = {
  opacity: 1,
  visibility: 'visible'
};

const notchedOutlineStyle = (
  theme: Theme,
  error?: boolean,
  noBorder?: boolean
) =>
  noBorder
    ? { borderWidth: 0 }
    : {
        borderWidth: '0.5px',
        borderColor: error ? theme.palette.error.main : 'transparent',
        transition: theme.transitions.create('border')
      };

const hoverNotchedOutline = (
  theme: Theme,
  error?: boolean,
  noBorder?: boolean
) =>
  noBorder
    ? { borderWidth: 0 }
    : {
        borderWidth: '0.5px',
        borderColor: error ? theme.palette.error.main : theme.palette.divider
      };

export const RichTextEditorStyled = styled(RichTextEditor, {
  shouldForwardProp: (propName) =>
    ![
      'error',
      'autoHideToolbar',
      'autoExpandToolbar',
      'autoHidePlaceholder',
      'noBorder'
    ].includes(propName as string)
})<
  RichTextEditorProps & {
    error?: boolean;
    autoHideToolbar?: boolean;
    autoExpandToolbar?: boolean;
    autoHidePlaceholder?: boolean;
    noBorder?: boolean;
  }
>(
  ({
    theme,
    error,
    autoHideToolbar,
    autoExpandToolbar,
    autoHidePlaceholder,
    noBorder
  }) => ({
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
      ...(autoHideToolbar && {
        ...hiddenState,
        ...commonTransitions(theme, 'visible', 'opacity', 'height')
      }),
      ...(autoExpandToolbar && { height: 0 }),
      borderBottom: 'none',
      backgroundColor: 'inherit',
      flexShrink: 0,
      overflow: 'hidden',
      bottom: 0,
      top: 'auto',
      borderRadius: 'inherit',

      '& > div > div > div': { padding: 4 },
      '& .MuiTiptap-RichTextField-content': {
        overflowX: 'auto',
        '&  > div': {
          flexWrap: 'nowrap'
        }
      }
    },

    '& [data-placeholder]': autoHidePlaceholder && {
      ...hiddenState,
      ...commonTransitions(theme, 'visible', 'opacity')
    },

    '& .MuiTiptap-RichTextContent-root': {
      overflow: 'auto',
      padding: EXTRA_PADDING,
      flex: 1,
      flexDirection: 'column',
      display: 'flex',
      '& [contenteditable]': {
        flex: 1
      }
    },

    '&.MuiTiptap-FieldContainer-focused, &.Mui-popupOpen, &:focus-within': {
      '.MuiTiptap-MenuBar-root': {
        ...(autoHideToolbar && focusedState),
        ...(autoExpandToolbar && { height: TOOLBAR_HEIGHT })
      },
      '[data-placeholder]': autoHidePlaceholder && focusedState
    },

    '& .MuiTiptap-FieldContainer-notchedOutline': notchedOutlineStyle(
      theme,
      error,
      noBorder
    ),
    '&:hover .MuiTiptap-FieldContainer-notchedOutline': hoverNotchedOutline(
      theme,
      error,
      noBorder
    ),
    '&.MuiTiptap-FieldContainer-focused .MuiTiptap-FieldContainer-notchedOutline':
      hoverNotchedOutline(theme, error, noBorder),

    '& .editor-select-heading': {
      [`.${outlinedInputClasses.notchedOutline}`]: { display: 'none' },
      '.MuiSelect-select': {
        width: 'auto',
        padding: '5px!important',
        minHeight: 0,
        display: 'inline-flex',
        ...theme.typography.button,
        '&:hover': {
          backgroundColor: `rgba(${theme.palette.text.primaryChannel} / ${theme.palette.action.hoverOpacity})`
        },
        [`.${svgIconClasses.root}`]: { fontSize: '1.25rem' }
      }
    },

    '& .ProseMirror': {
      wordBreak: 'break-word'
    }
  })
);
