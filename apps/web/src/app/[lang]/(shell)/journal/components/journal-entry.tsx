'use client';

import { journalStore } from '@/stores/journal-store';
import { RenderJournal } from './render-journal';
import { JournalItem } from '../types';
import { journalPrompts } from '../constants/journal-prompts';
import { useLingui } from '@lingui/react';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Divider from '@mui/material/Divider';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import dayjs from 'dayjs';
import { useMemo } from 'react';
import { useBoolean } from 'usehooks-ts';
import { StyledTab } from '@/components/styled-tab';
import { UpdateJournal } from './update-journal';
import { SxProps } from '@mui/material/styles';
import { JournalActions } from './journal-actions';
import { Entitlement } from '@/entitlements/enums';
import { useUpsellOffering } from '@/entitlements/hooks/use-upsell-offering';
import Box from '@mui/material/Box';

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

  const actions = !updateMode && (
    <JournalActions
      journalId={journal.id}
      onUpdate={() => setUpdateMode(true)}
    />
  );

  return (
    <Card sx={cardProps}>
      <CardContent sx={{ position: 'relative' }}>
        <Box display="flex" flexDirection={{ xs: 'column', md: 'row' }} gap={2}>
          <Box
            sx={{
              display: 'flex',
              flexDirection: { xs: 'row', md: 'column' },
              width: { xs: '100%', md: 90 }
            }}
          >
            <Typography color="text.secondary" variant="body2">
              {dayjs.utc(journal.datetime).tz().format('dddd')} &nbsp;
            </Typography>
            <Typography color="text.secondary" variant="body2">
              {dayjs.utc(journal.datetime).tz().format('MMM DD, YYYY')}
            </Typography>
          </Box>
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
          <Box display="flex" flex={1} flexDirection="column" gap={2}>
            {prompt && !prompt.isHidden && (
              <div>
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
              </div>
            )}
            <JournalActions
              hideDraft={updateMode}
              journalId={journal.id}
              onUpdate={() => setUpdateMode(true)}
            />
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
          </Box>
        </Box>
      </CardContent>
    </Card>
  );
}
