'use client';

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
import { Entitlement } from '@/entitlements/enums';
import { useUpsellOffering } from '@/entitlements/hooks/use-upsell-offering';
import { Box } from '@mui/material';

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

  const { isEntitled, showUpsell } = useUpsellOffering({
    requiredEntitlements: [
      Entitlement.MASTERY,
      Entitlement.PRO,
      Entitlement.STARTER
    ]
  });

  return (
    <Card sx={cardProps}>
      <CardContent>
        <Stack direction={{ xs: 'column', md: 'row' }} spacing={2}>
          <Stack
            spacing={0}
            direction={{ xs: 'row', md: 'column' }}
            width={{ xs: '100%', md: 90 }}
          >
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
                {!prompt.isHidden ? (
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
                ) : (
                  // Empty spacer
                  <Box />
                )}
                <Stack alignItems="center" justifyContent="space-between">
                  {!updateMode && draftResponses && (
                    <Link
                      color="text.secondary"
                      fontSize="small"
                      onClick={() => {
                        if (isEntitled) {
                          setUpdateMode(true);
                        } else {
                          showUpsell();
                        }
                      }}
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
                  <Box
                    sx={[!isEntitled && { cursor: 'pointer' }]}
                    onClick={(e) => {
                      if (!isEntitled) {
                        e.stopPropagation();
                        e.preventDefault();
                        showUpsell();
                      }
                    }}
                  >
                    <JournalActions
                      journalId={journal.id}
                      onUpdate={() => setUpdateMode(true)}
                      disabled={!isEntitled}
                    />
                  </Box>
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
                onClick={() => {
                  if (isEntitled) {
                    setUpdateMode(true);
                  } else {
                    showUpsell();
                  }
                }}
                journal={journal}
              />
            )}
          </Stack>
        </Stack>
      </CardContent>
    </Card>
  );
}
