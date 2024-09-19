'use client';

import { Editor } from '@/libs/editor';
import { EditorRef } from '@/libs/editor/types';
import { setEditorContent } from '@/libs/editor/utils';
import { Trans } from '@lingui/macro';
import { useLingui } from '@lingui/react';
import LoadingButton, { LoadingButtonProps } from '@mui/lab/LoadingButton';
import { useTheme } from '@mui/material';
import Box from '@mui/material/Box';
import Divider from '@mui/material/Divider';
import Typography from '@mui/material/Typography';
import { useRef, useState } from 'react';
import { useCreateCommentMutation } from '../../api/comments/create';
import { authStore } from '@/stores/auth-store';
import { CommentParentType, CommentType } from '@/__generated__/API';
import { styled } from '@mui/material/styles';

export function EntityCommentsEditor({
  parentId,
  commentParentType,
  commentContent,
  mode,
  onCancelHandler,
  onSubmitHandler,
  onSubmitLoading
}: {
  parentId: string;
  mode: 'CREATE' | 'REPLY' | 'EDIT';
  commentContent?: string; // for edit mode
  commentParentType?: CommentParentType | null;
  onCancelHandler?: () => void;
  onSubmitHandler?: (comment: string) => void;
  onSubmitLoading?: boolean;
}) {
  const editorRef = useRef<EditorRef>(null);
  const userProfileId = authStore.useTracked.userId();
  const { i18n } = useLingui();
  const [value, setValue] = useState(commentContent ?? '');
  const muiTheme = useTheme();
  const { isPending: commentIsCreating, mutateAsync: createCommentMutation } =
    useCreateCommentMutation({
      onSuccess() {
        setValue('');
      }
    });

  const isEmpty = !value?.length;
  const submitComment = async () => {
    analytics.track('Click', {
      element_id: 'create-comment-submit-button',
      parent_id: parentId,
      type: 'BUTTON'
    });
    if (isEmpty) {
      return;
    }
    await createCommentMutation({
      content: value,
      parentId: parentId,
      type: CommentType.COMMENT,
      parentType: commentParentType
    });
    setValue('');
    setEditorContent(editorRef.current?.editor);
  };

  const cancelStyle = {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    width: '50%',
    fontSize: '0.75rem',
    fontWeight: '500',
    cursor: 'pointer'
  };

  const StyledEditor = styled(Editor, {
    shouldForwardProp: (propName) => propName !== 'autohideToolbar'
  })<{ autohideToolbar?: boolean }>(({ theme, autohideToolbar }) => ({
    ...(autohideToolbar
      ? {
        '.MuiTiptap-MenuBar-root': {
          opacity: 0,
          transition: theme.transitions.create('opacity'),
          visibility: 'hidden',
          // height: '1rem',
        },
        '&.MuiTiptap-FieldContainer-focused, &.Mui-popupOpen, &:focus-within': {
          '.MuiTiptap-MenuBar-root': {
            opacity: 1,
            visibility: 'visible',
            // height: '3rem',
          }
        }
      }
      : {})
  }));

  return (
    <Box
      sx={{
        position: 'relative',
        display: 'block',
        color: muiTheme.palette.text.primary,
        backgroundColor: muiTheme.palette.background.default,
        borderRadius: '10px',
        width: '100%'
      }}
    >
      <Editor
        // autohideToolbar
        maxRows={4}
        RichTextFieldProps={{ variant: 'standard' }}
        ref={editorRef}
        content={value}
        onChange={setValue}
        placeholder={i18n.t('entity-comment.editor-placeholder')}
      />

      <Divider sx={{ opacity: 0.5, marginBottom: 1 }} />

      {
        mode === 'CREATE' && (
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'center',
              paddingBottom: '8px'
            }}
          >
            <OrangeButton
              loading={commentIsCreating}
              onClick={submitComment}
              disabled={!userProfileId || isEmpty}
            >
              <Trans id="entity-comment.comment">Comment</Trans>
            </OrangeButton>
          </Box>
        )
      }

      {
        mode === 'REPLY' && (
          <Box sx={{ display: 'flex', padding: '8px 16px' }}>
            <Typography sx={cancelStyle} onClick={() => onCancelHandler?.()}>
              <Trans id="entity-comment.cancel">Cancel</Trans>
            </Typography>
            <OrangeButton
              loading={onSubmitLoading}
              disabled={!userProfileId || isEmpty}
              onClick={() => {
                onSubmitHandler?.(value);
              }}
            >
              <Trans id="entity-comment.reply">Reply</Trans>
            </OrangeButton>
          </Box>
        )
      }

      {
        mode === 'EDIT' && (
          <Box sx={{ display: 'flex', padding: '8px 16px' }}>
            <Typography sx={cancelStyle} onClick={() => onCancelHandler?.()}>
              <Trans id="entity-comment.cancel">Cancel</Trans>
            </Typography>
            <OrangeButton
              disabled={!userProfileId || isEmpty}
              loading={onSubmitLoading}
              onClick={() => onSubmitHandler?.(value)}
            >
              <Trans id="entity-comment.edit">Edit</Trans>
            </OrangeButton>
          </Box>
        )
      }
    </Box >
  );
}

const OrangeButton = (props: LoadingButtonProps) => {
  return (
    <LoadingButton
      color="secondary"
      sx={{
        width: '90%',
        fontWeight: '600'
      }}
      {...props}
    />
  );
};
