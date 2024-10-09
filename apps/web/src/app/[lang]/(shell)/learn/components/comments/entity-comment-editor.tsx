'use client';

import { Editor } from '@/libs/editor';
import { EditorRef } from '@/libs/editor/types';
import { setEditorContent } from '@/libs/editor/utils';
import { Trans } from '@lingui/macro';
import { useLingui } from '@lingui/react';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import LoadingButton from '@mui/lab/LoadingButton';
import { useTheme } from '@mui/material';
import Box from '@mui/material/Box';
import { styled } from '@mui/material/styles';
import { useRef, useState } from 'react';
import { useCreateCommentMutation } from '../../api/comments/create';
import { authStore } from '@/stores/auth-store';
import { CommentParentType, CommentType } from '@/__generated__/API';
import { EDITOR_MAX_LENGTH } from '@/libs/editor/utils';

export function EntityCommentsEditor({
  parentId,
  commentParentType,
  commentContent,
  mode,
  onCancelHandler,
  onSubmitHandler,
  onSubmitLoading,
  editorPlaceHolder,
}: {
  parentId: string;
  mode: 'CREATE' | 'REPLY' | 'EDIT';
  commentContent?: string; // for edit mode
  commentParentType?: CommentParentType | null;
  onCancelHandler?: () => void;
  onSubmitHandler?: (comment: string) => void;
  onSubmitLoading?: boolean;
  editorPlaceHolder?: string;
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

  const StyledActionsContainer = styled(Stack, {
    shouldForwardProp: (propName) => propName !== 'isSecondary'
  })<{ isSecondary: boolean }>(({ theme, isSecondary = false }) => ({
    ...(isSecondary ? { marginTop: '0.40rem' } : {
      [theme.breakpoints.up('sm')]: {
        position: 'absolute',
        bottom: '4px',
        right: '8px',
      },
      [theme.breakpoints.down('sm')]: {
        marginTop: '0.40rem',
      },
    }),
    justifyContent: 'flex-end',
  }));

  const StyledActionButton = styled(LoadingButton)(({ theme }) => ({
    maxWidth: '5rem',
    fontWeight: '600'
  }));

  const isSecondary = ['REPLY', 'EDIT'].includes(mode);

  return (
    <Box
      sx={{
        position: 'relative',
        color: muiTheme.palette.text.primary,
        width: '100%',
        ...(isSecondary ? {
          marginLeft: '-0.25rem',
        } : {}
        )
      }}
    >
      <Editor
        autoHideToolbar
        autoExpandToolbar
        noBorder
        ref={editorRef}
        content={value}
        onChange={setValue}
        placeholder={editorPlaceHolder || i18n.t('entity-comment.editor-placeholder')}
        minRows={0}
        maxRows={4}
        maxLength={Math.floor(EDITOR_MAX_LENGTH)}
      />

      {
        mode === 'CREATE' && (
          <StyledActionsContainer isSecondary={false}>
            <StyledActionButton
              loading={commentIsCreating}
              onClick={submitComment}
              disabled={!userProfileId || isEmpty}
            >
              <Trans id="entity-comment.comment">Comment</Trans>
            </StyledActionButton>
          </StyledActionsContainer>
        )
      }

      {
        mode === 'REPLY' && (
          <StyledActionsContainer isSecondary>
            <Button
              variant="text"
              onClick={() => onCancelHandler?.()}
              color="inherit"
              size="small">
              <Trans id="entity-comment.cancel">Cancel</Trans>
            </Button>
            <StyledActionButton
              loading={onSubmitLoading}
              disabled={!userProfileId || isEmpty}
              onClick={() => {
                onSubmitHandler?.(value);
              }}
            >
              <Trans id="entity-comment.reply">Reply</Trans>
            </StyledActionButton>
          </StyledActionsContainer>
        )
      }

      {
        mode === 'EDIT' && (
          <StyledActionsContainer isSecondary>
            <Button
              variant="text"
              onClick={() => onCancelHandler?.()}
              color="inherit"
              size="small">
              <Trans id="entity-comment.cancel">Cancel</Trans>
            </Button>
            <StyledActionButton
              disabled={!userProfileId || isEmpty}
              loading={onSubmitLoading}
              onClick={() => onSubmitHandler?.(value)}
            >
              <Trans id="entity-comment.edit">Edit</Trans>
            </StyledActionButton>
          </StyledActionsContainer>
        )
      }
    </Box >
  );
}

