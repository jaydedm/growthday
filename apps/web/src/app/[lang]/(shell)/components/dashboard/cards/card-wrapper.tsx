'use client';

import { CommentSelectionSetResponse } from '@/app/[lang]/(shell)/learn/api/comments/read';
import Box from '@mui/material/Box';
import dynamic from 'next/dynamic';
import { ReactNode, useState } from 'react';
import { CardToModal } from './card-to-modal-wrapper';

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
  disableShowMore?: boolean;
  parentType: CommentSelectionSetResponse['parentType'];
};

export function DashboardCardWrapper({
  parentId,
  children,
  commentsTitle,
  disableShowMore = true,
  parentType
}: DashboardCardWrapperProps) {
  const [showMoreComments, setShowMoreComments] = useState<boolean>(false);

  const openBackDrop = () => setShowMoreComments(true);
  const closeBackDrop = () => setShowMoreComments(false);

  return (
    <CardToModal isExpanded={showMoreComments} onClose={closeBackDrop}>
      <Box zIndex={1} position="relative">
        {showMoreComments ? commentsTitle : children}
      </Box>
      {!disableShowMore && (
        <Box paddingX={'1rem'}>
          <EntityComments
            threadId={parentId}
            parentType={parentType}
            parentId={parentId}
            openBackDrop={openBackDrop}
            showMoreComments={showMoreComments}
            displayFirstComment
          />
        </Box>
      )}
    </CardToModal>
  );
}
