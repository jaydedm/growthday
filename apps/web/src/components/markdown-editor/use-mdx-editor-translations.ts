import { useLingui } from '@lingui/react';
import { Translation } from '@mdxeditor/editor';
import { useCallback, useMemo } from 'react';

export function useMdxEditorTranslations(): Translation {
  const linguiCtx = useLingui();

  const translations: Record<string, (values?: Record<string, any>) => string> =
    useMemo(
      () => ({
        'dialogControls.save': (values?: Record<string, any>) =>
          linguiCtx.i18n.t({
            id: 'editor.dialogControls.save',
            message: 'Save',
            values,
          }),
        'dialogControls.cancel': (values?: Record<string, any>) =>
          linguiCtx.i18n.t({
            id: 'editor.dialogControls.cancel',
            message: 'Cancel',
            values,
          }),
        'createLink.url': (values?: Record<string, any>) =>
          linguiCtx.i18n.t({
            id: 'editor.createLink.url',
            message: 'URL',
            values,
          }),
        'createLink.urlPlaceholder': (values?: Record<string, any>) =>
          linguiCtx.i18n.t({
            id: 'editor.createLink.urlPlaceholder',
            message: 'Select or paste an URL',
            values,
          }),
        'createLink.title': (values?: Record<string, any>) =>
          linguiCtx.i18n.t({
            id: 'editor.createLink.title',
            message: 'Title',
            values,
          }),
        'createLink.saveTooltip': (values?: Record<string, any>) =>
          linguiCtx.i18n.t({
            id: 'editor.createLink.saveTooltip',
            message: 'Set URL',
            values,
          }),
        'createLink.cancelTooltip': (values?: Record<string, any>) =>
          linguiCtx.i18n.t({
            id: 'editor.createLink.cancelTooltip',
            message: 'Cancel Change',
            values,
          }),
        'linkPreview.open': (values?: Record<string, any>) =>
          linguiCtx.i18n.t({
            id: 'editor.linkPreview.open',
            message: 'Open {url} in new window',
            values,
          }),
        'linkPreview.edit': (values?: Record<string, any>) =>
          linguiCtx.i18n.t({
            id: 'editor.linkPreview.edit',
            message: 'Edit link URL',
            values,
          }),
        'linkPreview.copyToClipboard': (values?: Record<string, any>) =>
          linguiCtx.i18n.t({
            id: 'editor.linkPreview.copyToClipboard',
            message: 'Copy to clipboard',
            values,
          }),
        'linkPreview.copied': (values?: Record<string, any>) =>
          linguiCtx.i18n.t({
            id: 'editor.linkPreview.copied',
            message: 'Copied!',
            values,
          }),
        'linkPreview.remove': (values?: Record<string, any>) =>
          linguiCtx.i18n.t({
            id: 'editor.linkPreview.remove',
            message: 'Remove link',
            values,
          }),
        'toolbar.blockTypes.paragraph': (values?: Record<string, any>) =>
          linguiCtx.i18n.t({
            id: 'editor.toolbar.blockTypes.paragraph',
            message: 'Paragraph',
            values,
          }),
        'toolbar.blockTypes.quote': (values?: Record<string, any>) =>
          linguiCtx.i18n.t({
            id: 'editor.toolbar.blockTypes.quote',
            message: 'Quote',
            values,
          }),
        'toolbar.blockTypes.heading': (values?: Record<string, any>) =>
          linguiCtx.i18n.t({
            id: 'editor.toolbar.blockTypes.heading',
            message: 'Heading {level}',
            values,
          }),
        'toolbar.blockTypeSelect.selectBlockTypeTooltip': (
          values?: Record<string, any>
        ) =>
          linguiCtx.i18n.t({
            id: 'editor.toolbar.blockTypeSelect.selectBlockTypeTooltip',
            message: 'Select block type',
            values,
          }),
        'toolbar.blockTypeSelect.placeholder': (values?: Record<string, any>) =>
          linguiCtx.i18n.t({
            id: 'editor.toolbar.blockTypeSelect.placeholder',
            message: 'Block type',
            values,
          }),
        'toolbar.removeBold': (values?: Record<string, any>) =>
          linguiCtx.i18n.t({
            id: 'editor.toolbar.removeBold',
            message: 'Remove bold',
            values,
          }),
        'toolbar.bold': (values?: Record<string, any>) =>
          linguiCtx.i18n.t({
            id: 'editor.toolbar.bold',
            message: 'Bold',
            values,
          }),
        'toolbar.removeItalic': (values?: Record<string, any>) =>
          linguiCtx.i18n.t({
            id: 'editor.toolbar.removeItalic',
            message: 'Remove italic',
            values,
          }),
        'toolbar.italic': (values?: Record<string, any>) =>
          linguiCtx.i18n.t({
            id: 'editor.toolbar.italic',
            message: 'Italic',
            values,
          }),
        'toolbar.underline': (values?: Record<string, any>) =>
          linguiCtx.i18n.t({
            id: 'editor.toolbar.underline',
            message: 'Remove underline',
            values,
          }),
        'toolbar.removeUnderline': (values?: Record<string, any>) =>
          linguiCtx.i18n.t({
            id: 'editor.toolbar.removeUnderline',
            message: 'Underline',
            values,
          }),
        'toolbar.link': (values?: Record<string, any>) =>
          linguiCtx.i18n.t({
            id: 'editor.toolbar.link',
            message: 'Create link',
            values,
          }),
        'toolbar.image': (values?: Record<string, any>) =>
          linguiCtx.i18n.t({
            id: 'editor.toolbar.image',
            message: 'Insert image',
            values,
          }),
        'toolbar.thematicBreak': (values?: Record<string, any>) =>
          linguiCtx.i18n.t({
            id: 'editor.toolbar.thematicBreak',
            message: 'Insert thematic break',
            values,
          }),
        'toolbar.bulletedList': (values?: Record<string, any>) =>
          linguiCtx.i18n.t({
            id: 'editor.toolbar.bulletedList',
            message: 'Bulleted list',
            values,
          }),
        'toolbar.numberedList': (values?: Record<string, any>) =>
          linguiCtx.i18n.t({
            id: 'editor.toolbar.numberedList',
            message: 'Numbered list',
            values,
          }),
        'toolbar.checkList': (values?: Record<string, any>) =>
          linguiCtx.i18n.t({
            id: 'editor.toolbar.checkList',
            message: 'Check list',
            values,
          }),
      }),
      [linguiCtx]
    );

  return useCallback(
    (key, _, interpolations) => translations[key](interpolations),
    [translations]
  );
}
