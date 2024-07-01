'use client';

import {
  BlockTypeSelect,
  BoldItalicUnderlineToggles,
  CreateLink,
  headingsPlugin,
  InsertThematicBreak,
  linkDialogPlugin,
  linkPlugin,
  listsPlugin,
  ListsToggle,
  markdownShortcutPlugin,
  MDXEditor,
  MDXEditorMethods,
  MDXEditorProps,
  quotePlugin,
  Separator,
  thematicBreakPlugin,
  toolbarPlugin,
} from '@mdxeditor/editor';
import { styled } from '@mui/material/styles';
import { clsx } from 'clsx';
import type { ForwardedRef } from 'react';
import { useMdxEditorTranslations } from './use-mdx-editor-translations';
import '@mdxeditor/editor/style.css';

const StyledMDXEditor = styled(MDXEditor)(
  ({ theme: { typography, palette } }) => ({
    '&.mdxeditor': {
      fontFamily: 'inherit',
      color: palette.text.secondary,
      display: 'flex',
      flexDirection: 'column',

      '--basePageBg': palette.background.default,
      '--baseBase': palette.action.focus,
      '--baseBgSubtle': palette.action.focus,
      '--baseBg': 'transparent',
      '--baseBgHover': palette.action.hover,
      '--baseBgActive': palette.action.hover,
      '--baseLine': palette.divider,
      '--baseBorder': palette.divider,
      '--baseBorderHover': palette.divider,
      '--baseSolid': palette.text.disabled,
      '--baseSolidHover': palette.text.disabled,
      '--baseText': palette.text.primary,
      '--baseTextContrast': palette.text.primary,

      '.mdxeditor-content': {
        fontFamily: 'inherit',

        'h1,h2,h3,h4,h5,h6,p,hr,blockquote,li': {
          margin: 0,
        },
        h1: typography.h1,
        h2: typography.h2,
        h3: typography.h3,
        h4: typography.h4,
        h5: typography.h5,
        h6: typography.h6,
        'p, li, a': typography.body1,
        hr: {
          backgroundColor: palette.divider,
          height: 1,
          border: 'none',
        },
        a: {
          color: palette.primary.main,
          fontWeight: 500,
          cursor: 'pointer',
          textDecoration: 'none',
          '&:hover, &:focus': {
            textDecoration: 'underline',
          },
        },
        'h1,h2,h3,h4,h5,h6,p,hr,blockquote,a,li': {
          fontFamily: 'inherit',
        },
        'li[role=checkbox]': {
          paddingRight: 0,
          marginInlineStart: 0,

          paddingLeft: 'var(--spacing-5)',
          marginLeft: 'calc(var(--spacing-5) * -1)',

          '&:before': {
            top: 4.5,
          },

          '&:after': {
            top: 8,
          },
        },
      },
      '.mdxeditor-toolbar': {
        order: 1,
        position: 'static',
      },

      '&.mdxeditor-readonly': {
        '.mdxeditor-toolbar': {
          background: 'transparent',
          opacity: 0.3,
        },
      },
    },
  })
);

export function InitializedMDXEditor({
  editorRef,
  ...props
}: { editorRef: ForwardedRef<MDXEditorMethods> | null } & MDXEditorProps) {
  const translation = useMdxEditorTranslations();
  return (
    <StyledMDXEditor
      className={clsx(props.readOnly && 'mdxeditor-readonly')}
      contentEditableClassName="mdxeditor-content"
      translation={translation}
      plugins={[
        headingsPlugin(),
        listsPlugin(),
        quotePlugin(),
        thematicBreakPlugin(),
        markdownShortcutPlugin(),
        linkPlugin(),
        linkDialogPlugin(),
        toolbarPlugin({
          toolbarContents: () => (
            <>
              <BoldItalicUnderlineToggles />
              <Separator />
              <BlockTypeSelect />
              <Separator />
              <ListsToggle options={['bullet', 'number']} />
              <Separator />
              <CreateLink />
              <Separator />
              <InsertThematicBreak />
            </>
          ),
        }),
      ]}
      {...props}
      ref={editorRef}
      onChange={(value) =>
        props.onChange?.((value || '').replace(/&#x20;/g, ' ').trim())
      }
    />
  );
}
