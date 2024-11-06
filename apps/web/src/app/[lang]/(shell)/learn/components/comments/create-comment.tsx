'use client';

import { CommentParentType } from '@/__generated__/API';
import { useGetCurrentUserProfile } from '@/app/[lang]/(shell)/profile/api/user-profile/read/client';
import ProfileAvatar from '@/components/profile/profile-avatar';
import { useLingui } from '@lingui/react';
import Box from '@mui/material/Box';
import { HTMLAttributes } from 'react';
import { CommentSelectionSetResponse } from '../../api/comments/read';
import { EntityCommentsEditor } from './entity-comment-editor';

export type CommentEditorWrapperProps = {
  parentId: CommentSelectionSetResponse['parentId'];
  parentType: CommentParentType;
  commentContainerStyles?: HTMLAttributes<HTMLDivElement>['style'];
  showAvatar?: boolean;
  editorPlaceHolder?: string;
  enableImageUpload?: boolean;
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
  const src = profile?.profileImage?.url;

  return (
    <Box sx={{ display: 'flex', width: '100%', padding: '0 4px' }}>
      {showAvatar && (
        <ProfileAvatar
          displayName={profile?.displayName}
          profileImage={profile?.profileImage}
          size={36}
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
