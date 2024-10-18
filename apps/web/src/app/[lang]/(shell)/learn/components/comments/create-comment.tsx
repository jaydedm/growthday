'use client';

import Box from '@mui/material/Box';
import { HTMLAttributes } from 'react';
import Avatar from '@mui/material/Avatar';
import { useGetCurrentUserProfile } from '@/app/[lang]/(shell)/profile/api/user-profile/read/client';
import { useS3Images } from '@/hooks/use-s3-images';
import { useLingui } from '@lingui/react';
import { CommentSelectionSetResponse } from '../../api/comments/read';
import { EntityCommentsEditor } from './entity-comment-editor';
import { CommentParentType } from '@/__generated__/API';

export type CommentEditorWrapperProps = {
  parentId: CommentSelectionSetResponse['parentId'];
  parentType: CommentParentType;
  commentContainerStyles?: HTMLAttributes<HTMLDivElement>['style'];
  showAvatar?: boolean;
  editorPlaceHolder?: string;
  enableImageUpload?: boolean
};

export function CreateComment({
  parentId,
  commentContainerStyles = {},
  parentType,
  showAvatar = true,
  editorPlaceHolder,
  enableImageUpload
}: CommentEditorWrapperProps) {
  const { i18n } = useLingui();
  const { data: profile } = useGetCurrentUserProfile();
  const [{ data: image }] = useS3Images(profile?.profileImage?.s3Key);
  const src = image?.url.href;

  return (
    <Box sx={{ display: 'flex', width: '100%', padding: '0 4px' }}>
      {showAvatar && (
        <Avatar
          alt={
            profile?.displayName ??
            i18n.t({
              id: 'app-header.profile-picture',
              message: 'Profile picture'
            })
          }
          src={src}
          sx={{
            width: 36,
            height: 36,
            mr: '0.5rem',
            display: { xs: 'none', md: 'flex' }
          }}
        />
      )}
      <EntityCommentsEditor
        commentParentType={parentType}
        parentId={parentId}
        mode="CREATE"
        editorPlaceHolder={editorPlaceHolder}
        enableImageUpload={enableImageUpload}
      />
    </Box>
  );
}
