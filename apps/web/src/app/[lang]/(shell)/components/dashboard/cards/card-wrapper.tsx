'use client';

import Stack from '@mui/material/Stack';
import { ReactNode, useState } from 'react';
import dynamic from 'next/dynamic';
import CardToModalWrapper from './card-to-modal-wrapper';
import { CommentSelectionSetResponse } from '@/app/[lang]/(shell)/learn/api/comments/read';

const EntityComments = dynamic(
  () =>
    import(
      '@/app/[lang]/(shell)/learn/components/comments/entity-comments'
    ).then((mod) => mod.EntityComments),
  { ssr: false }
);

export type DashboardCardWrapperProps = {
  parentId: string;
  children?: ReactNode;
  commentsTitle?: ReactNode;
  disableShowMore?: boolean
  parentType: CommentSelectionSetResponse['parentType'];
};


export function DashboardCardWrapper({
  parentId,
  children,
  commentsTitle,
  disableShowMore = true,
  parentType,
}: DashboardCardWrapperProps) {
  const [showMoreComments, setShowMoreComments] = useState<boolean>(false);

  const openBackDrop = () => setShowMoreComments(true);
  const closeBackDrop = () => setShowMoreComments(false);

  return (
    <CardToModalWrapper isExpanded={showMoreComments} onClose={closeBackDrop} >
      <Stack borderRadius="inherit" direction="column" px={0.5}>
        {(showMoreComments) ? (commentsTitle) : (children)}
        {!disableShowMore && (
          <EntityComments
            parentType={parentType}
            parentId={parentId}
            openBackDrop={openBackDrop}
            showMoreComments={showMoreComments}
            displayFirstComment
            hideEditor
          />
        )}
      </Stack>
    </CardToModalWrapper>
  );
}
