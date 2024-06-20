import { useLingui } from '@lingui/react';
import { Translation } from '@mdxeditor/editor';
import { useCallback, useMemo } from 'react';

export function useMdxEditorTranslations(): Translation {
  const linguiCtx = useLingui();

  const translations: Record<string, (values?: Record<string, any>) => string> =
    useMemo(
      () => ({
        'admonitions.caution': (values?: Record<string, any>) =>
          linguiCtx.i18n.t({
            id: 'editor.admonitions.caution',
            message: 'Caution',
            values,
          }),
        'admonitions.changeType': (values?: Record<string, any>) =>
          linguiCtx.i18n.t({
            id: 'editor.admonitions.changeType',
            message: 'Select admonition type',
            values,
          }),
        'admonitions.danger': (values?: Record<string, any>) =>
          linguiCtx.i18n.t({
            id: 'editor.admonitions.danger',
            message: 'Danger',
            values,
          }),
        'admonitions.info': (values?: Record<string, any>) =>
          linguiCtx.i18n.t({
            id: 'editor.admonitions.info',
            message: 'Info',
            values,
          }),
        'admonitions.note': (values?: Record<string, any>) =>
          linguiCtx.i18n.t({
            id: 'editor.admonitions.note',
            message: 'Note',
            values,
          }),
        'admonitions.placeholder': (values?: Record<string, any>) =>
          linguiCtx.i18n.t({
            id: 'editor.admonitions.placeholder',
            message: 'Admonition type',
            values,
          }),
        'admonitions.tip': (values?: Record<string, any>) =>
          linguiCtx.i18n.t({
            id: 'editor.admonitions.tip',
            message: 'Tip',
            values,
          }),
        'codeBlock.language': (values?: Record<string, any>) =>
          linguiCtx.i18n.t({
            id: 'editor.codeBlock.language',
            message: 'Code block language',
            values,
          }),
        'codeBlock.selectLanguage': (values?: Record<string, any>) =>
          linguiCtx.i18n.t({
            id: 'editor.codeBlock.selectLanguage',
            message: 'Select code block language',
            values,
          }),
        'contentArea.editableMarkdown': (values?: Record<string, any>) =>
          linguiCtx.i18n.t({
            id: 'editor.contentArea.editableMarkdown',
            message: 'editable markdown',
            values,
          }),
        'createLink.cancelTooltip': (values?: Record<string, any>) =>
          linguiCtx.i18n.t({
            id: 'editor.createLink.cancelTooltip',
            message: 'Cancel change',
            values,
          }),
        'createLink.saveTooltip': (values?: Record<string, any>) =>
          linguiCtx.i18n.t({
            id: 'editor.createLink.saveTooltip',
            message: 'Set URL',
            values,
          }),
        'createLink.title': (values?: Record<string, any>) =>
          linguiCtx.i18n.t({
            id: 'editor.createLink.title',
            message: 'Title',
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
        'dialogControls.cancel': (values?: Record<string, any>) =>
          linguiCtx.i18n.t({
            id: 'editor.dialogControls.cancel',
            message: 'Cancel',
            values,
          }),
        'dialogControls.save': (values?: Record<string, any>) =>
          linguiCtx.i18n.t({
            id: 'editor.dialogControls.save',
            message: 'Save',
            values,
          }),
        'frontmatterEditor.addEntry': (values?: Record<string, any>) =>
          linguiCtx.i18n.t({
            id: 'editor.frontmatterEditor.addEntry',
            message: 'Add entry',
            values,
          }),
        'frontmatterEditor.key': (values?: Record<string, any>) =>
          linguiCtx.i18n.t({
            id: 'editor.frontmatterEditor.key',
            message: 'Key',
            values,
          }),
        'frontmatterEditor.title': (values?: Record<string, any>) =>
          linguiCtx.i18n.t({
            id: 'editor.frontmatterEditor.title',
            message: 'Edit document frontmatter',
            values,
          }),
        'frontmatterEditor.value': (values?: Record<string, any>) =>
          linguiCtx.i18n.t({
            id: 'editor.frontmatterEditor.value',
            message: 'Value',
            values,
          }),
        'imageEditor.editImage': (values?: Record<string, any>) =>
          linguiCtx.i18n.t({
            id: 'editor.imageEditor.editImage',
            message: 'Edit image',
            values,
          }),
        'linkPreview.copied': (values?: Record<string, any>) =>
          linguiCtx.i18n.t({
            id: 'editor.linkPreview.copied',
            message: 'Copied!',
            values,
          }),
        'linkPreview.copyToClipboard': (values?: Record<string, any>) =>
          linguiCtx.i18n.t({
            id: 'editor.linkPreview.copyToClipboard',
            message: 'Copy to clipboard',
            values,
          }),
        'linkPreview.edit': (values?: Record<string, any>) =>
          linguiCtx.i18n.t({
            id: 'editor.linkPreview.edit',
            message: 'Edit link URL',
            values,
          }),
        'linkPreview.open': (values?: Record<string, any>) =>
          linguiCtx.i18n.t({
            id: 'editor.linkPreview.open',
            message: 'Open {{url}} in new window',
            values,
          }),
        'linkPreview.remove': (values?: Record<string, any>) =>
          linguiCtx.i18n.t({
            id: 'editor.linkPreview.remove',
            message: 'Remove link',
            values,
          }),
        'table.alignCenter': (values?: Record<string, any>) =>
          linguiCtx.i18n.t({
            id: 'editor.table.alignCenter',
            message: 'Align center',
            values,
          }),
        'table.alignLeft': (values?: Record<string, any>) =>
          linguiCtx.i18n.t({
            id: 'editor.table.alignLeft',
            message: 'Align left',
            values,
          }),
        'table.alignRight': (values?: Record<string, any>) =>
          linguiCtx.i18n.t({
            id: 'editor.table.alignRight',
            message: 'Align right',
            values,
          }),
        'table.columnMenu': (values?: Record<string, any>) =>
          linguiCtx.i18n.t({
            id: 'editor.table.columnMenu',
            message: 'Column menu',
            values,
          }),
        'table.deleteColumn': (values?: Record<string, any>) =>
          linguiCtx.i18n.t({
            id: 'editor.table.deleteColumn',
            message: 'Delete this column',
            values,
          }),
        'table.deleteRow': (values?: Record<string, any>) =>
          linguiCtx.i18n.t({
            id: 'editor.table.deleteRow',
            message: 'Delete this row',
            values,
          }),
        'table.deleteTable': (values?: Record<string, any>) =>
          linguiCtx.i18n.t({
            id: 'editor.table.deleteTable',
            message: 'Delete table',
            values,
          }),
        'table.insertColumnLeft': (values?: Record<string, any>) =>
          linguiCtx.i18n.t({
            id: 'editor.table.insertColumnLeft',
            message: 'Insert a column to the left of this one',
            values,
          }),
        'table.insertColumnRight': (values?: Record<string, any>) =>
          linguiCtx.i18n.t({
            id: 'editor.table.insertColumnRight',
            message: 'Insert a column to the right of this one',
            values,
          }),
        'table.insertRowAbove': (values?: Record<string, any>) =>
          linguiCtx.i18n.t({
            id: 'editor.table.insertRowAbove',
            message: 'Insert a row above this one',
            values,
          }),
        'table.insertRowBelow': (values?: Record<string, any>) =>
          linguiCtx.i18n.t({
            id: 'editor.table.insertRowBelow',
            message: 'Insert a row below this one',
            values,
          }),
        'table.rowMenu': (values?: Record<string, any>) =>
          linguiCtx.i18n.t({
            id: 'editor.table.rowMenu',
            message: 'Row menu',
            values,
          }),
        'table.textAlignment': (values?: Record<string, any>) =>
          linguiCtx.i18n.t({
            id: 'editor.table.textAlignment',
            message: 'Text alignment',
            values,
          }),
        'toolbar.admonition': (values?: Record<string, any>) =>
          linguiCtx.i18n.t({
            id: 'editor.toolbar.admonition',
            message: 'Insert Admonition',
            values,
          }),
        'toolbar.blockTypeSelect.placeholder': (values?: Record<string, any>) =>
          linguiCtx.i18n.t({
            id: 'editor.toolbar.blockTypeSelect.placeholder',
            message: 'Block type',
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
        'toolbar.blockTypes.heading': (values?: Record<string, any>) =>
          linguiCtx.i18n.t({
            id: 'editor.toolbar.blockTypes.heading',
            message: 'Heading {{level}}',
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
        'toolbar.bold': (values?: Record<string, any>) =>
          linguiCtx.i18n.t({
            id: 'editor.toolbar.bold',
            message: 'Bold',
            values,
          }),
        'toolbar.bulletedList': (values?: Record<string, any>) =>
          linguiCtx.i18n.t({
            id: 'editor.toolbar.bulletedList',
            message: 'Bulleted list',
            values,
          }),
        'toolbar.checkList': (values?: Record<string, any>) =>
          linguiCtx.i18n.t({
            id: 'editor.toolbar.checkList',
            message: 'Check list',
            values,
          }),
        'toolbar.codeBlock': (values?: Record<string, any>) =>
          linguiCtx.i18n.t({
            id: 'editor.toolbar.codeBlock',
            message: 'Insert Code Block',
            values,
          }),
        'toolbar.deleteSandpack': (values?: Record<string, any>) =>
          linguiCtx.i18n.t({
            id: 'editor.toolbar.deleteSandpack',
            message: 'Delete this code block',
            values,
          }),
        'toolbar.diffMode': (values?: Record<string, any>) =>
          linguiCtx.i18n.t({
            id: 'editor.toolbar.diffMode',
            message: 'Diff mode',
            values,
          }),
        'toolbar.editFrontmatter': (values?: Record<string, any>) =>
          linguiCtx.i18n.t({
            id: 'editor.toolbar.editFrontmatter',
            message: 'Edit frontmatter',
            values,
          }),
        'toolbar.image': (values?: Record<string, any>) =>
          linguiCtx.i18n.t({
            id: 'editor.toolbar.image',
            message: 'Insert image',
            values,
          }),
        'toolbar.inlineCode': (values?: Record<string, any>) =>
          linguiCtx.i18n.t({
            id: 'editor.toolbar.inlineCode',
            message: 'Inline code format',
            values,
          }),
        'toolbar.insertFrontmatter': (values?: Record<string, any>) =>
          linguiCtx.i18n.t({
            id: 'editor.toolbar.insertFrontmatter',
            message: 'Insert frontmatter',
            values,
          }),
        'toolbar.insertSandpack': (values?: Record<string, any>) =>
          linguiCtx.i18n.t({
            id: 'editor.toolbar.insertSandpack',
            message: 'Insert Sandpack',
            values,
          }),
        'toolbar.italic': (values?: Record<string, any>) =>
          linguiCtx.i18n.t({
            id: 'editor.toolbar.italic',
            message: 'Italic',
            values,
          }),
        'toolbar.link': (values?: Record<string, any>) =>
          linguiCtx.i18n.t({
            id: 'editor.toolbar.link',
            message: 'Create link',
            values,
          }),
        'toolbar.numberedList': (values?: Record<string, any>) =>
          linguiCtx.i18n.t({
            id: 'editor.toolbar.numberedList',
            message: 'Numbered list',
            values,
          }),
        'toolbar.redo': (values?: Record<string, any>) =>
          linguiCtx.i18n.t({
            id: 'editor.toolbar.redo',
            message: 'Redo {{shortcut}}',
            values,
          }),
        'toolbar.removeBold': (values?: Record<string, any>) =>
          linguiCtx.i18n.t({
            id: 'editor.toolbar.removeBold',
            message: 'Remove bold',
            values,
          }),
        'toolbar.removeInlineCode': (values?: Record<string, any>) =>
          linguiCtx.i18n.t({
            id: 'editor.toolbar.removeInlineCode',
            message: 'Remove code format',
            values,
          }),
        'toolbar.removeItalic': (values?: Record<string, any>) =>
          linguiCtx.i18n.t({
            id: 'editor.toolbar.removeItalic',
            message: 'Remove italic',
            values,
          }),
        'toolbar.removeUnderline': (values?: Record<string, any>) =>
          linguiCtx.i18n.t({
            id: 'editor.toolbar.removeUnderline',
            message: 'Underline',
            values,
          }),
        'toolbar.richText': (values?: Record<string, any>) =>
          linguiCtx.i18n.t({
            id: 'editor.toolbar.richText',
            message: 'Rich text',
            values,
          }),
        'toolbar.source': (values?: Record<string, any>) =>
          linguiCtx.i18n.t({
            id: 'editor.toolbar.source',
            message: 'Source mode',
            values,
          }),
        'toolbar.table': (values?: Record<string, any>) =>
          linguiCtx.i18n.t({
            id: 'editor.toolbar.table',
            message: 'Insert Table',
            values,
          }),
        'toolbar.thematicBreak': (values?: Record<string, any>) =>
          linguiCtx.i18n.t({
            id: 'editor.toolbar.thematicBreak',
            message: 'Insert thematic break',
            values,
          }),
        'toolbar.toggleGroup': (values?: Record<string, any>) =>
          linguiCtx.i18n.t({
            id: 'editor.toolbar.toggleGroup',
            message: 'toggle group',
            values,
          }),
        'toolbar.underline': (values?: Record<string, any>) =>
          linguiCtx.i18n.t({
            id: 'editor.toolbar.underline',
            message: 'Remove underline',
            values,
          }),
        'toolbar.undo': (values?: Record<string, any>) =>
          linguiCtx.i18n.t({
            id: 'editor.toolbar.undo',
            message: 'Undo {{shortcut}}',
            values,
          }),
        'uploadImage.addViaUrlInstructions': (values?: Record<string, any>) =>
          linguiCtx.i18n.t({
            id: 'editor.uploadImage.addViaUrlInstructions',
            message: 'Or add an image from an URL:',
            values,
          }),
        'uploadImage.alt': (values?: Record<string, any>) =>
          linguiCtx.i18n.t({
            id: 'editor.uploadImage.alt',
            message: 'Alt:',
            values,
          }),
        'uploadImage.autoCompletePlaceholder': (values?: Record<string, any>) =>
          linguiCtx.i18n.t({
            id: 'editor.uploadImage.autoCompletePlaceholder',
            message: 'Select or paste an image src',
            values,
          }),
        'uploadImage.title': (values?: Record<string, any>) =>
          linguiCtx.i18n.t({
            id: 'editor.uploadImage.title',
            message: 'Title:',
            values,
          }),
        'uploadImage.uploadInstructions': (values?: Record<string, any>) =>
          linguiCtx.i18n.t({
            id: 'editor.uploadImage.uploadInstructions',
            message: 'Upload an image from your device:',
            values,
          }),
      }),
      [linguiCtx]
    );

  return useCallback(
    (key, _, interpolations) => translations[key]?.(interpolations) ?? '',
    [translations]
  );
}
