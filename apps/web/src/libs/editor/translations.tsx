import { Trans } from '@lingui/macro';
import { LinkBubbleMenuProps, MenuSelectHeadingProps } from 'mui-tiptap';

export const linkBubbleMenuLabels: LinkBubbleMenuProps['labels'] = {
  viewLinkEditButtonLabel: (
    <Trans id="editor.linkBubbleMenu.viewLinkEditButton">Edit link</Trans>
  ),
  viewLinkRemoveButtonLabel: (
    <Trans id="editor.linkBubbleMenu.viewLinkRemoveButton">Remove link</Trans>
  ),
  editLinkAddTitle: (
    <Trans id="editor.linkBubbleMenu.editLinkAdd">Add new link</Trans>
  ),
  editLinkEditTitle: (
    <Trans id="editor.linkBubbleMenu.editLinkEdit">Update this link</Trans>
  ),
  editLinkCancelButtonLabel: (
    <Trans id="editor.linkBubbleMenu.editLinkCancelButton">Cancel</Trans>
  ),
  editLinkTextInputLabel: (
    <Trans id="editor.linkBubbleMenu.editLinkTextInput">Text content</Trans>
  ),
  editLinkHrefInputLabel: (
    <Trans id="editor.linkBubbleMenu.editLinkHrefInput">URL</Trans>
  ),
  editLinkSaveButtonLabel: (
    <Trans id="editor.linkBubbleMenu.editLinkSaveButton">Save</Trans>
  )
};

export const menuSelectHeadingLabels: MenuSelectHeadingProps['labels'] = {
  empty: <Trans id="editor.menuSelectHeading.empty">Change</Trans>,
  paragraph: <Trans id="editor.menuSelectHeading.paragraph">Paragraph</Trans>,
  heading1: <Trans id="editor.menuSelectHeading.heading1">H1</Trans>,
  heading2: <Trans id="editor.menuSelectHeading.heading2">H2</Trans>,
  heading3: <Trans id="editor.menuSelectHeading.heading3">H3</Trans>,
  heading4: <Trans id="editor.menuSelectHeading.heading4">H4</Trans>,
  heading5: <Trans id="editor.menuSelectHeading.heading5">H5</Trans>,
  heading6: <Trans id="editor.menuSelectHeading.heading6">H6</Trans>
};
