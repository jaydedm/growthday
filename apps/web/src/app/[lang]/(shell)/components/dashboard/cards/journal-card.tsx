'use client';

import { JournalInlineEditor } from '@/app/[lang]/(shell)/journal/components/journal-inline-editor';
import { Box, CardContent, CardHeader, Typography } from '@mui/material';
import { Trans } from '@lingui/macro';
import { DashboardCardProps } from './types';
import { JournalPrivacy } from '@/app/[lang]/(shell)/journal/components/journal-privacy';
import { CommentParentType } from '@/__generated__/API';
import { DashboardCardWrapper } from './card-wrapper';

export function JournalCard({ card, onComplete }: DashboardCardProps) {
  const parentId = `dashboard#${card.date}#${card.id}`;
  const title = (
    <Typography variant="h6" fontWeight={600}>
      <Trans id="dashboard.journalTitle">
        Fill out today&apos;s mindset prompt
      </Trans>
    </Typography>
  );
  return (
    <DashboardCardWrapper
      parentId={parentId}
      parentType={CommentParentType.JOURNAL}
      commentsTitle={<CardHeader title={title} />}
    >
      <Box id="morning-mindset">
        <CardHeader
          sx={{ paddingBottom: 0 }}
          title={title}
          action={<JournalPrivacy />}
        />
        <CardContent>
          <JournalInlineEditor
            parentId={parentId}
            customPrompt={card.customPrompt}
            customPromptImage={card.image}
            onCreate={onComplete}
          />
        </CardContent>
      </Box>
    </DashboardCardWrapper>
  );
}
