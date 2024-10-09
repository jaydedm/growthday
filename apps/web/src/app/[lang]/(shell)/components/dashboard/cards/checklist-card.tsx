'use client';

import { useCallback } from 'react';
import { CardHeader, Typography, Box } from '@mui/material';
import { Trans } from '@lingui/macro';
import { checklistStore } from '@/stores/checklist-store';
import { useCreateCommentMutation } from '@/app/[lang]/(shell)/learn/api/comments/create';
import { ChecklistList } from '@/app/[lang]/(shell)/checklists/components/checklist-list';
import { CommentParentType, CommentType } from '@/__generated__/API';
import { DashboardCardWrapper } from './card-wrapper';
import { DashboardCardProps } from './types';
import { authStore } from '@/stores/auth-store';

export function ChecklistCard({ card, onComplete }: DashboardCardProps) {
  const user = authStore.useTracked.user();
  const onCancel = () => { };

  const { mutate: createComment } = useCreateCommentMutation({
    onSuccess: onCancel
  });

  const parentId = `dashboard#${card.date}#${card.id}`;

  const createChecklistComment = (checklistTitles: Array<string> = []) => {
    let list = `<ul>`;
    checklistTitles.forEach((taskTitle) => {
      list = `${list}<li>${taskTitle}</li>`;
    });
    return (list = `${list}</ul>`);
  };

  const onShareClicked = useCallback(() => {
    const taskTitles = checklistStore.get.taskTitles();
    const commentContent = createChecklistComment(taskTitles);

    createComment({
      content: commentContent,
      parentId: parentId,
      type: CommentType.COMMENT,
      parentType: CommentParentType.CHECKLIST
    });
  }, [createComment, parentId]);

  if (!user) return null;

  return (
    <>
      <DashboardCardWrapper
        parentId={parentId}
        parentType={CommentParentType.CHECKLIST}
        disableShowMore={false}
        commentsTitle={
          <CardHeader
            sx={{ paddingBottom: 0 }}
            title={
              <Typography variant="h6" fontWeight={600}>
                <Trans id="dashboard.checklistCommentsTitle">
                  Today&apos;s Checklist Comments
                </Trans>
              </Typography>
            }
          />
        }
      >
        <CardHeader
          sx={{ paddingBottom: 0 }}
          title={
            <Typography variant="h6" fontWeight={600}>
              <Trans id="dashboard.checklistTitle">
                Today&apos;s Checklist
              </Trans>
            </Typography>
          }
        />
        <Box
          sx={{
            width: '100%',
            px: '1rem',
            display: 'flex',
            flexDirection: 'column'
          }}
        >
          <ChecklistList
            onComplete={onComplete}
            onShare={onShareClicked}
            todayDate={card.date}
            showShareButton
          />
        </Box>
      </DashboardCardWrapper>
    </>
  );
}
