'use client';

import useStableCallback from '@/hooks/use-stable-callback';
import { useUpdatedValue } from '@/hooks/use-updated-value';
import { getEditorContent } from '@/libs/editor/utils';
import { decomposeUrl } from '@/utils/decompose-url';
import { Trans } from '@lingui/macro';
import { useLingui } from '@lingui/react';
import { TitleOutlined } from '@mui/icons-material';
import { Box, FormHelperText } from '@mui/material';
import { Editor, EditorEvents } from '@tiptap/core';
import { Placeholder } from '@tiptap/extension-placeholder';
import { clsx } from 'clsx';
import {
  LinkBubbleMenu,
  MenuButtonAddImage,
  MenuButtonBold,
  MenuButtonBulletedList,
  MenuButtonEditLink,
  MenuButtonHorizontalRule,
  MenuButtonItalic,
  MenuButtonOrderedList,
  MenuButtonUnderline,
  MenuControlsContainer,
  MenuSelectHeading
} from 'mui-tiptap';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { EscapeShortcut, extensions, SubmitShortcut } from './config';
import { RichTextEditorStyled } from './styled';
import { linkBubbleMenuLabels, menuSelectHeadingLabels } from './translations';
import { EditorProps } from './types';
import { TOOLBAR_HEIGHT, EXTRA_PADDING, LINE_HEIGHT } from './styled';

export function calculateEditorHeight(rows?: number, expand?: boolean) {
  return rows
    ? (expand ? 0 : TOOLBAR_HEIGHT) + EXTRA_PADDING * 2 + rows * LINE_HEIGHT
    : undefined;
}

export function InitializeEditor({
  editorRef,
  LinkBubbleMenuProps,
  placeholder,
  onChange,
  onUpdate,
  onSubmit,
  onEscape,
  onValidate,
  maxLength,
  error,
  onImageAdd,
  maxRows,
  minRows = 0,
  enablePrivacy,
  ...props
}: EditorProps & { onImageAdd?(): void }) {
  const [isPopupOpen, setIsPopupOpen] = useState(false);
  const [isValidState, setIsValidState] = useState<boolean>();
  const onValidateRef = useUpdatedValue(onValidate);
  const onSubmitRef = useUpdatedValue(onSubmit);
  const onEscapeRef = useUpdatedValue(onEscape);
  const linguiContext = useLingui();
  const lastContentRef = useRef<string>('');

  const canAddImage = !!onImageAdd;
  const imageAddStable = useStableCallback(onImageAdd);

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
            id: 'editor.menuSelectHeading.ariaLabel',
            message: 'Text headings'
          })}
          labels={menuSelectHeadingLabels}
          onOpen={() => setIsPopupOpen(true)}
          onClose={() => setIsPopupOpen(false)}
          renderValue={() => <TitleOutlined />}
          IconComponent={() => null}
          className="editor-select-heading"
        />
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
        {canAddImage && (
          <MenuButtonAddImage
            onClick={imageAddStable}
            tooltipLabel={i18n.t({
              id: 'editor.menuButtonAddImage.tooltipLabel',
              message: 'Add Image'
            })}
          />
        )}
      </MenuControlsContainer>
    );
  }, [canAddImage, imageAddStable, linguiContext]);

  const renderBubbleMenu = useCallback(
    () => (
      <LinkBubbleMenu
        formatHref={(url) => decomposeUrl(url).href}
        labels={linkBubbleMenuLabels}
        {...LinkBubbleMenuProps}
      />
    ),
    [LinkBubbleMenuProps]
  );

  const handleValidation = useCallback(
    (content: string = '') => {
      if (maxLength && onValidateRef.current) {
        const length = content?.length ?? 0;
        const isValid = length < maxLength;

        if (isValid !== isValidState) {
          setIsValidState(isValid);
          onValidateRef.current({
            isValid,
            length,
            maxLength
          });
        }
      }
    },
    [maxLength, onValidateRef, isValidState]
  );

  useEffect(() => {
    handleValidation(props.content as string);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [props.content]);

  const handleUpdate = useCallback(
    ({ editor, transaction }: EditorEvents['update']) => {
      const content = getEditorContent(editor);
      if (content !== lastContentRef.current) {
        lastContentRef.current = content;
        onChange?.(content, editor);
      }
      onUpdate?.({ editor, transaction });
      handleValidation(content);
    },
    [handleValidation, onChange, onUpdate]
  );

  const extensionsWithProps = useMemo(
    () => [
      ...extensions,
      ...(onSubmitRef.current
        ? [
            SubmitShortcut.configure({
              onSubmit: (editor: Editor) =>
                onSubmitRef.current?.(getEditorContent(editor), editor)
            })
          ]
        : []),
      ...(onEscapeRef.current
        ? [
            EscapeShortcut.configure({
              onEscape: (editor: Editor) => onEscapeRef.current?.(editor)
            })
          ]
        : []),
      Placeholder.configure({
        placeholder
      })
    ],
    [onSubmitRef, onEscapeRef, placeholder]
  );

  return (
    <>
      <Box
        component="div"
        position="relative"
        minHeight={calculateEditorHeight(minRows, props.autoExpandToolbar)}
        maxHeight={calculateEditorHeight(maxRows)}
        sx={[
          (theme) => ({
            transition: theme.transitions.create(['min-height', 'max-height'], {
              duration: theme.transitions.duration.shortest
            })
          }),
          minRows
            ? {
                '& .tiptap.ProseMirror': {
                  minHeight: minRows * LINE_HEIGHT
                }
              }
            : {}
        ]}
      >
        <RichTextEditorStyled
          ref={editorRef}
          extensions={extensionsWithProps}
          renderControls={renderControls}
          editorProps={{
            attributes: {
              'data-testid': 'rich-text-editor-input',
              ...(enablePrivacy && { ['data-dd-privacy']: 'mask' })
            }
          }}
          {...props}
          immediatelyRender={false}
          className={clsx(props.className, { 'Mui-popupOpen': isPopupOpen })}
          error={!!error || isValidState === false}
          onUpdate={handleUpdate}
        >
          {renderBubbleMenu}
        </RichTextEditorStyled>
      </Box>
      {((maxLength && isValidState === false) || error) && (
        <FormHelperText sx={{ ml: 2, mt: 0.5 }} error>
          {error || (
            <Trans id="validations.max-length">
              Should be less than {maxLength} characters
            </Trans>
          )}
        </FormHelperText>
      )}
    </>
  );
}
