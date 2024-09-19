'use client';
import { CardHeader, CardContent, Typography, Box } from '@mui/material';
import Tooltip from '@mui/material/Tooltip';
import { InfoOutlined, } from '@mui/icons-material';
import IconButton from '@mui/material/IconButton';
import { Trans } from '@lingui/macro';
import dayjs from 'dayjs';
import { useLingui } from '@lingui/react';
import { DashboardCardWrapper } from './card-wrapper';
import { DashboardCardProps } from './types';
import { ChecklistList } from '../../../checklists/components/checklist-list';
import { useCreateCommentMutation } from '@/app/[lang]/(shell)/learn/api/comments/create';
import { useCallback } from 'react';
import { CommentParentType, CommentType } from '@/__generated__/API';

export function ChecklistCard({ card, onComplete }: DashboardCardProps) {

  const { i18n } = useLingui();
  const onCancel = () => { };

  const { mutate: createComment } = useCreateCommentMutation({
    onSuccess: onCancel
  });

  const parentId = `dashboard#${card.date}#${card.id}`;
  // since the calendar store always get
  const currentDate = dayjs().format('YYYY-MM-DD');

  const onShareClicked = useCallback(
    (checklist: [] = []) => {
      createComment({
        content: checklist.join(','),
        parentId: parentId,
        type: CommentType.COMMENT,
        parentType: CommentParentType.COMMENT
      });
    },
    [createComment, parentId],
  )

  return (

    <DashboardCardWrapper
      parentId={parentId}
      commentsTitle={<CardHeader
        title={
          <Typography variant="h6" fontWeight={600}>
            <Trans id="dashboard.checklistTitle">
              Today&apos;s Checklist
            </Trans>
          </Typography>
        } />
      }>
      <CardHeader
        title={
          <Box sx={{ width: '100%', justifyContent: 'space-between', display: 'flex' }}>
            <Typography variant="h6" fontWeight={600}>
              <Trans id="dashboard.checklistTitle">
                Today&apos;s Checklist
              </Trans>
            </Typography>
            <Tooltip title={
              i18n.t({
                id: 'checklist-item.checklist-options',
                message: 'Checklist Options'
              })
            } placement="top-start">
              <IconButton aria-label="fingerprint" color="secondary">
                <InfoOutlined fontSize="medium" />
              </IconButton>
            </Tooltip>
          </Box>
        }
      />
      <CardContent>
        <ChecklistList
          onComplete={onComplete}
          onShare={onShareClicked}
          todayDate={currentDate}
        />
      </CardContent>
    </DashboardCardWrapper>
  );
}
