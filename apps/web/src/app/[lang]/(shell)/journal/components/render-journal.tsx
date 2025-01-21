import { RenderHTML } from '@/libs/editor/html';
import Stack from '@mui/material/Stack';
import { SxProps, Theme } from '@mui/material/styles';
import compact from 'lodash-es/compact';
import {
  journalPromptQuestions,
  journalPrompts
} from '../constants/journal-prompts';
import { useLingui } from '@lingui/react';
import { useMemo } from 'react';
import { JournalItem } from '../types';
import Typography from '@mui/material/Typography';
import { ImageUploadList } from '@/components/image-upload-list';
import Box from '@mui/material/Box';

export type RenderJournalProps = {
  journal: JournalItem;
  hideJournalPrompt?: boolean;
  contentContainerStyles?: SxProps<Theme>;
  onClick?: () => void;
};

export function RenderJournal({
  journal,
  hideJournalPrompt,
  contentContainerStyles,
  onClick
}: RenderJournalProps) {
  const { journalType, customPrompts, responses } = journal;
  const { i18n } = useLingui();

  const prompt = useMemo(
    () => journalPrompts.find((prompt) => prompt.id === journalType),
    [journalType]
  );

  const questions = useMemo(
    () =>
      customPrompts?.length
        ? customPrompts.map((prompt) => prompt?.trim())
        : prompt
          ? journalPromptQuestions[prompt.id].map((prompt) =>
              i18n.t(prompt)?.trim()
            )
          : [],
    [i18n, customPrompts, prompt]
  );

  return (
    <Stack direction="column" spacing={3}>
      {responses?.map((response, index) =>
        response ? (
          <Box key={index}>
            {!hideJournalPrompt && questions[index] && (
              <Typography variant="body2" fontWeight={600} gutterBottom>
                {questions[index]}
              </Typography>
            )}
            <RenderHTML
              enablePrivacy
              onClick={onClick}
              sx={[
                {
                  cursor: 'text',
                  borderRadius: 0.5,
                  padding: '4px 6px',
                  margin: '0 -6px',
                  '&:hover': {
                    backgroundColor: 'action.hover'
                  }
                },
                ...(Array.isArray(contentContainerStyles)
                  ? contentContainerStyles
                  : [contentContainerStyles])
              ]}
            >
              {response}
            </RenderHTML>
          </Box>
        ) : null
      )}
      <ImageUploadList
        enablePrivacy
        feature="journal"
        value={compact(journal.images)}
      />
    </Stack>
  );
}
