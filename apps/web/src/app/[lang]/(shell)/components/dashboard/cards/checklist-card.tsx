'use client';


import { useCallback } from 'react';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import CardHeader from '@mui/material/CardHeader';
import Typography from '@mui/material/Typography';
import { Trans } from '@lingui/macro';
import { authStore } from '@/stores/auth-store';
import { checklistStore } from '@/stores/checklist-store';
import { useCreateCommentMutation } from '@/app/[lang]/(shell)/learn/api/comments/create';
import { ChecklistList } from '@/app/[lang]/(shell)/checklists/components/checklist-list';
import { CommentParentType, CommentType } from '@/__generated__/API';
import { ChecklistList } from '@/app/[lang]/(shell)/checklists/components/checklist-list';
import { useCreateCommentMutation } from '@/app/[lang]/(shell)/learn/api/comments/create';
import { checklistStore } from '@/stores/checklist-store';
import { Trans } from '@lingui/macro';
import { Box, CardHeader, Typography } from '@mui/material';
import { useCallback } from 'react';
import { getThreadIdForCard } from '../utils/get-threadid-for-card';
import { DashboardCardWrapper } from './card-wrapper';
import { DashboardCardProps } from './types';

export function ChecklistCard({ card, onComplete }: DashboardCardProps) {
  const user = authStore.useTracked.user();
  const onCancel = () => {};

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
      threadId: getThreadIdForCard(card),
      content: commentContent,
      parentId: parentId,
      type: CommentType.COMMENT,
      parentType: CommentParentType.CHECKLIST
    });
  }, [card, createComment, parentId]);

  return (
    <>
      {/* disabled until after initial 3.0 launch */}
      {/* <DashboardCardWrapper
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
      > */}
      <Card>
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
            pt: 1,
            display: 'flex',
            flexDirection: 'column',
          }}
        >
          <Box position="relative" width="100%" minHeight={user ? '180px' : '140px'}>
            <ChecklistList
              onComplete={onComplete}
              onShare={onShareClicked}
              todayDate={card.date}
              // showShareButton // disabled until after initial 3.0 launch
            />
          </Box>
        </Box>
      </Card>
    </>
  );
}
