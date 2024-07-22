'use client';

import { useLingui } from '@lingui/react';
import { EditorEvents } from '@tiptap/core';
import { Placeholder } from '@tiptap/extension-placeholder';
import {
  LinkBubbleMenu,
  MenuButtonBold,
  MenuButtonBulletedList,
  MenuButtonEditLink,
  MenuButtonHorizontalRule,
  MenuButtonItalic,
  MenuButtonOrderedList,
  MenuButtonRemoveFormatting,
  MenuButtonUnderline,
  MenuControlsContainer,
  MenuDivider,
  MenuSelectHeading
} from 'mui-tiptap';
import { useCallback, useMemo } from 'react';
import { extensions } from './config';
import { RichTextEditorStyled } from './styled';
import { linkBubbleMenuLabels, menuSelectHeadingLabels } from './translations';
import { EditorProps } from './types';
import sanitize from 'sanitize-html';

export function InitializeEditor({
  editorRef,
  LinkBubbleMenuProps,
  placeholder,
  onChange,
  onUpdate,
  ...props
}: EditorProps) {
  const linguiContext = useLingui();
  const renderControls = useCallback(() => {
    const { i18n } = linguiContext;
    return (
      <MenuControlsContainer>
        <MenuSelectHeading
          aria-label={i18n.t({
            id: 'editor.menuSelectHeading.ariaLabel',
            message: 'Text headings'
          })}
          tooltipTitle={i18n.t({
            id: 'editor.menuSelectHeading.tooltipTitle',
            message: 'Styles'
          })}
          labels={menuSelectHeadingLabels}
        />
        {/*<MenuDivider />*/}
        <MenuButtonBold
          tooltipLabel={i18n.t({
            id: 'editor.menuButtonBold.tooltipLabel',
            message: 'Bold'
          })}
        />
        <MenuButtonItalic
          tooltipLabel={i18n.t({
            id: 'editor.menuButtonItalic.tooltipLabel',
            message: 'Italic'
          })}
        />
        <MenuButtonUnderline
          tooltipLabel={i18n.t({
            id: 'editor.menuButtonUnderline.tooltipLabel',
            message: 'Underline'
          })}
        />
        {/*<MenuDivider />*/}
        <MenuButtonOrderedList
          tooltipLabel={i18n.t({
            id: 'editor.menuButtonOrderedList.tooltipLabel',
            message: 'Ordered list'
          })}
        />
        <MenuButtonBulletedList
          tooltipLabel={i18n.t({
            id: 'editor.menuButtonBulletedList.tooltipLabel',
            message: 'Bulleted list'
          })}
        />
        {/*<MenuDivider />*/}
        <MenuButtonEditLink
          tooltipLabel={i18n.t({
            id: 'editor.menuButtonEditLink.tooltipLabel',
            message: 'Link'
          })}
        />
        <MenuButtonHorizontalRule
          tooltipLabel={i18n.t({
            id: 'editor.menuButtonHorizontalRule.tooltipLabel',
            message: 'Horizontal line'
          })}
        />
        <MenuButtonRemoveFormatting
          tooltipLabel={i18n.t({
            id: 'editor.menuButtonRemoveFormatting.tooltipLabel',
            message: 'Remove formatting'
          })}
        />
      </MenuControlsContainer>
    );
  }, [linguiContext]);
  const renderBubbleMenu = useCallback(
    () => (
      <LinkBubbleMenu labels={linkBubbleMenuLabels} {...LinkBubbleMenuProps} />
    ),
    [LinkBubbleMenuProps]
  );

  const handleUpdate = useCallback(
    ({ editor, transaction }: EditorEvents['update']) => {
      const htmlContent = editor.getHTML();
      const textContent = editor.getText();
      const content = textContent.trim() ? sanitize(htmlContent) : '';
      onChange?.(content, editor);
      onUpdate?.({ editor, transaction });
    },
    [onChange, onUpdate]
  );

  const extensionsWithPlaceholder = useMemo(
    () => [
      ...extensions,
      Placeholder.configure({
        placeholder
      })
    ],
    [placeholder]
  );

  return (
    <RichTextEditorStyled
      ref={editorRef}
      extensions={extensionsWithPlaceholder}
      renderControls={renderControls}
      editorProps={{ attributes: { 'data-testid': 'rich-text-editor-input' } }}
      {...props}
      onUpdate={handleUpdate}
    >
      {renderBubbleMenu}
    </RichTextEditorStyled>
  );
}
