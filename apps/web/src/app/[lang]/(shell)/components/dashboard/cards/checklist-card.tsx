'use client';

import { useCallback } from 'react';
import { CardHeader, Typography, Box } from '@mui/material';
import { Trans } from '@lingui/macro';
import dayjs from 'dayjs';
import { calendarStore } from '@/stores/calendar-store';
import { useCreateCommentMutation } from '@/app/[lang]/(shell)/learn/api/comments/create';
import { ChecklistList } from '@/app/[lang]/(shell)/checklists/components/checklist-list';
import { CommentParentType, CommentType } from '@/__generated__/API';
import { DashboardCardWrapper } from './card-wrapper';
import { DashboardCardProps } from './types';

export function ChecklistCard({ card, onComplete }: DashboardCardProps) {
  const onCancel = () => {};

  const { mutate: createComment } = useCreateCommentMutation({
    onSuccess: onCancel
  });

  const parentId = `dashboard#${card.date}#${card.id}`;
  // since the calendar store always get
  const currentDate = dayjs().format('YYYY-MM-DD');

  const createChecklistComment = (checklistTitles: Array<string> = []) => {
    let list = `<ul>`;
    checklistTitles.forEach((taskTitle) => {
      list = `${list}<li>${taskTitle}</li>`;
    });
    return (list = `${list}</ul>`);
  };

  const onShareClicked = useCallback(() => {
    const taskTitles = calendarStore.get.taskTitles();
    const commentContent = createChecklistComment(taskTitles);

    createComment({
      content: commentContent,
      parentId: parentId,
      type: CommentType.COMMENT,
      parentType: CommentParentType.CHECKLIST
    });
  }, [createComment, parentId]);

  return (
    <>
      <DashboardCardWrapper
        parentId={parentId}
        parentType={CommentParentType.CHECKLIST}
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
            todayDate={currentDate}
            showShareButton
          />
        </Box>
      </DashboardCardWrapper>
    </>
  );
}
