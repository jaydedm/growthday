'use client';

import { SocialShareButton } from '@/components/social-share/social-share-button';
import { journalStore } from '@/stores/journal-store';
import Link from '@mui/material/Link';
import { RenderJournal } from './render-journal';
import { JournalItem } from '../types';
import { journalPrompts } from '../constants/journal-prompts';
import { Trans } from '@lingui/macro';
import { useLingui } from '@lingui/react';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Divider from '@mui/material/Divider';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import dayjs from 'dayjs';
import { useMemo } from 'react';
import { useBoolean } from 'usehooks-ts';
import { StyledTab } from '@/components/styled-tab';
import { UpdateJournal } from './update-journal';
import { SxProps } from '@mui/material/styles';
import { JournalActions } from './journal-actions';

export type JournalEntryProps = {
  journal: JournalItem;
  cardProps?: SxProps;
};

export function JournalEntry({ journal, cardProps }: JournalEntryProps) {
  const draftResponses = journalStore.useTracked.update()[journal.id];
  const { i18n } = useLingui();

  const { value: updateMode, setValue: setUpdateMode } = useBoolean();

  const prompt = useMemo(
    () => journalPrompts.find((prompt) => prompt.id === journal.journalType),
    [journal.journalType]
  );

  return (
    <Card sx={cardProps}>
      <CardContent>
        <Stack direction={{ xs: 'column', md: 'row' }} spacing={2}>
          <Stack spacing={0} direction={{ xs: 'row', md: 'column' }}>
            <Typography color="text.secondary" variant="body2">
              {dayjs.tz(journal.datetime).format('dddd')} &nbsp;
            </Typography>
            <Typography color="text.secondary" variant="body2">
              {dayjs.tz(journal.datetime).format('MMM DD, YY')}
            </Typography>
          </Stack>
          <Divider
            sx={{ display: { xs: 'none', md: 'flex' } }}
            orientation="vertical"
            flexItem
          />
          <Divider
            sx={{ display: { xs: 'flex', md: 'none' } }}
            orientation="horizontal"
            flexItem
          />
          <Stack flex={1} spacing={2} direction="column">
            {prompt && (
              <Stack alignItems="center" justifyContent="space-between">
                <StyledTab
                  sx={{
                    opacity: 1,
                    boxShadow: 'none',
                    padding: 0,
                    pointerEvents: 'none'
                  }}
                  icon={<prompt.icon />}
                  iconPosition="start"
                  label={i18n.t(prompt.title)}
                />
                <Stack alignItems="center" justifyContent="space-between">
                  {!updateMode && draftResponses && (
                    <Link
                      color="text.secondary"
                      fontSize="small"
                      onClick={() => setUpdateMode(true)}
                    >
                      <EditOutlinedIcon
                        color="inherit"
                        sx={{
                          verticalAlign: 'text-bottom',
                          fontSize: 16,
                          mr: 0.25
                        }}
                      />
                      <Trans id="journal.action.draft">Draft</Trans>
                    </Link>
                  )}
                  <SocialShareButton
                    title={i18n.t('journal.share.title')}
                    description={i18n.t('journal.share.description')}
                  />
                  <JournalActions
                    journalId={journal.id}
                    onUpdate={() => setUpdateMode(true)}
                  />
                </Stack>
              </Stack>
            )}
            {updateMode ? (
              <UpdateJournal
                onCancelOrFinish={() => setUpdateMode(false)}
                journal={journal}
              />
            ) : (
              <RenderJournal
                onClick={() => setUpdateMode(true)}
                journal={journal}
              />
            )}
          </Stack>
        </Stack>
      </CardContent>
    </Card>
  );
}
