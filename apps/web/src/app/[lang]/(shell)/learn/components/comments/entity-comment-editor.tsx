'use client';

import { CdnImage, CommentParentType, CommentType } from '@/__generated__/API';
import {
  CdnImageUploadList,
  CdnImageUploadListRef
} from '@/components/cdn-image-upload/cdn-image-upload-list';
import { Editor } from '@/libs/editor';
import { EditorRef } from '@/libs/editor/types';
import { EDITOR_MAX_LENGTH, setEditorContent } from '@/libs/editor/utils';
import { useAuthStore } from '@/stores/auth-store-provider';
import { Trans } from '@lingui/macro';
import { useLingui } from '@lingui/react';
import LoadingButton from '@mui/lab/LoadingButton';
import { useTheme } from '@mui/material';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import { styled } from '@mui/material/styles';
import dayjs from 'dayjs';
import { useRef, useState } from 'react';
import { useCreateCommentMutation } from '../../api/comments/create';
import { useUpsellOffering } from '@/entitlements/hooks/use-upsell-offering';
import { Entitlement } from '@/entitlements/enums';
import { LockOutlined } from '@mui/icons-material';

export function EntityCommentsEditor({
  threadId,
  parentId,
  commentParentType,
  commentContent,
  mode,
  onCancelHandler,
  onSubmitHandler,
  onSubmitLoading,
  editorPlaceHolder,
  initialCommentImages,
  enableImageUpload
}: {
  threadId: string;
  parentId: string;
  mode: 'CREATE' | 'REPLY' | 'EDIT';
  commentContent?: string; // for edit mode
  commentParentType?: CommentParentType | null;
  onCancelHandler?: () => void;
  onSubmitHandler?: (comment: string, images: CdnImage[]) => void;
  onSubmitLoading?: boolean;
  editorPlaceHolder?: string;
  initialCommentImages?: CdnImage[] | null;
  enableImageUpload?: boolean;
}) {
  const authStore = useAuthStore();
  const editorRef = useRef<EditorRef>(null);
  const userProfileId = authStore.useTracked.userId();
  const { i18n } = useLingui();
  const [value, setValue] = useState(commentContent ?? '');
  const [images, setImages] = useState<CdnImage[]>(initialCommentImages ?? []);
  const muiTheme = useTheme();
  const { isPending: commentIsCreating, mutateAsync: createCommentMutation } =
    useCreateCommentMutation({
      onSuccess: () => {
        setValue('');
        setImages([]);
      }
    });

  const { isEntitled, showUpsell } = useUpsellOffering({
    requiredEntitlements: [
      Entitlement.MASTERY,
      Entitlement.PRO,
      Entitlement.STARTER
    ]
  });

  const isEmpty = !value?.length;
  const submitComment = async () => {
    const isReply = mode === CommentType.REPLY;
    const trackingElId = isReply
      ? 'reply-submit'
      : 'create-comment-submit-button';

    analytics.track('Click', {
      element_id: trackingElId,
      parent_id: 'Comments',
      type: 'BUTTON'
    });

    if (isEmpty) {
      return;
    }

    const creationType = isReply ? CommentType.REPLY : CommentType.COMMENT;

    await createCommentMutation({
      threadId: threadId,
      content: value,
      parentId: parentId,
      type: creationType,
      parentType: commentParentType,
      images
    });
    onSubmitHandler?.(value, images);
    setEditorContent(editorRef.current?.editor);
  };

  const StyledActionsContainer = styled(Stack, {
    shouldForwardProp: (propName) => propName !== 'isSecondary'
  })<{ isSecondary: boolean }>(({ theme, isSecondary = false }) => ({
    ...(isSecondary
      ? { marginTop: '0.40rem' }
      : {
          [theme.breakpoints.up('sm')]: {
            position: 'absolute',
            bottom: '4px',
            right: '8px'
          },
          [theme.breakpoints.down('sm')]: {
            marginTop: '0.40rem'
          }
        }),
    justifyContent: 'flex-end'
  }));

  const StyledActionButton = styled(LoadingButton)(({ startIcon, theme }) => ({
    maxWidth: startIcon ? '7rem' : '5rem',
    fontWeight: '600'
  }));

  const isSecondary = ['REPLY', 'EDIT'].includes(mode);

  const uploadRef = useRef<CdnImageUploadListRef>(null);

  return (
    <Box
      sx={[
        {
          position: 'relative',
          color: muiTheme.palette.text.primary,
          width: '100%',
          ...(isSecondary
            ? {
                marginLeft: '-0.25rem'
              }
            : {})
        },
        !isEntitled && { cursor: 'pointer' }
      ]}
      onClick={(e) => {
        e.stopPropagation();
        if (!isEntitled) {
          showUpsell();
        }
      }}
    >
      <Editor
        autoHideToolbar
        autoExpandToolbar
        noBorder
        ref={editorRef}
        content={value}
        editable={isEntitled}
        onChange={(val) => {
          if (isEntitled) {
            setValue(val);
          }
        }}
        placeholder={
          editorPlaceHolder || i18n.t('entity-comment.editor-placeholder')
        }
        minRows={0}
        maxRows={4}
        maxLength={Math.floor(EDITOR_MAX_LENGTH)}
        onImageAdd={
          enableImageUpload
            ? () => {
                uploadRef.current?.addImage();
              }
            : undefined
        }
        {...(isSecondary ? {autofocus: "start"} : {})}
      />

      {enableImageUpload && (
        <Box mt={2}>
          <CdnImageUploadList
            ref={uploadRef}
            value={images}
            onChange={setImages}
            partitionId={`comments-${dayjs.tz().format('YYYY-MM')}`}
            maxFiles={1}
            preserveRatio
            hideAdd
          />
        </Box>
      )}
      {mode === 'CREATE' && (
        <StyledActionsContainer isSecondary={!!enableImageUpload}>
          <StyledActionButton
            sx={{maxWidth: '8.5rem'}}
            loading={commentIsCreating}
            onClick={submitComment}
            disabled={!userProfileId || isEmpty || !isEntitled}
            startIcon={!isEntitled && <LockOutlined />}
          >
            <Trans id="entity-comment.comment">Comment</Trans>
          </StyledActionButton>
        </StyledActionsContainer>
      )}

      {mode === 'REPLY' && (
        <StyledActionsContainer isSecondary>
          {!!onCancelHandler && (
            <Button
              variant="text"
              onClick={(e) => {
                // Do not open upsell if present
                e.stopPropagation();
                onCancelHandler();
              }}
              color="inherit"
              size="small"
            >
              <Trans id="entity-comment.cancel">Cancel</Trans>
            </Button>
          )}
          <StyledActionButton
            loading={commentIsCreating}
            disabled={!userProfileId || isEmpty || !isEntitled}
            startIcon={!isEntitled && <LockOutlined />}
            onClick={() => {
              submitComment();
            }}
          >
            <Trans id="entity-comment.reply">Reply</Trans>
          </StyledActionButton>
        </StyledActionsContainer>
      )}

      {mode === 'EDIT' && (
        <StyledActionsContainer isSecondary>
          <Button
            variant="text"
            onClick={(e) => {
              e.stopPropagation();
              onCancelHandler?.();
            }}
            color="inherit"
            size="small"
          >
            <Trans id="entity-comment.cancel">Cancel</Trans>
          </Button>
          <StyledActionButton
            disabled={!userProfileId || isEmpty || !isEntitled}
            loading={onSubmitLoading}
            startIcon={!isEntitled && <LockOutlined />}
            onClick={() => onSubmitHandler?.(value, images)}
          >
            <Trans id="common.save">Save</Trans>
          </StyledActionButton>
        </StyledActionsContainer>
      )}
    </Box>
  );
}
