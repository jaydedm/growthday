'use client';

import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import { ReactNode, useState } from 'react';
import { CommentParentType } from '@/__generated__/API';
import { Card } from '@mui/material';
import dynamic from 'next/dynamic';
import { BackdropContainer } from './backdrop-container'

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
};


export function DashboardCardWrapper({
  parentId,
  children,
  commentsTitle,
  disableShowMore = true,
}: DashboardCardWrapperProps) {
  const [showMoreComments, setShowMoreComments] = useState<Boolean>(false);

  const openBackDrop = () => setShowMoreComments(true);
  const closeBackDrop = () => setShowMoreComments(false);

  return (
    <BackdropContainer show={showMoreComments} onClose={closeBackDrop}>
      <Card >
        <Paper>
          <Stack borderRadius="inherit" direction="column">
            {(showMoreComments) ? (commentsTitle) : (children)}
            {!disableShowMore && (
              <EntityComments
                parentType={CommentParentType.ENTITY}
                parentId={parentId}
                commentContainerStyles={{ maxHeight: '500px', overflowY: 'auto' }}
                openBackDrop={openBackDrop}
                showMoreComments={showMoreComments}
                displayFirstComment
                hideEditor
              />
            )}
          </Stack>
        </Paper>
      </Card>
    </BackdropContainer>
  );
}
