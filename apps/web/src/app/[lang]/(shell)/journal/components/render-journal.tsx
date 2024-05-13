import { JournalEditor } from '@/app/[lang]/(shell)/journal/components/journal-editor';
import Stack from '@mui/material/Stack';
import {
  journalPromptQuestions,
  journalPrompts,
} from '../constants/journal-prompts';
import { useLingui } from '@lingui/react';
import { useMemo } from 'react';
import { ListJournalItem } from '../types';
import { Markdown } from '@/components/markdown';
import Typography from '@mui/material/Typography';

export type RenderJournalProps = {
  journal: ListJournalItem;
};

export function RenderJournal({ journal }: RenderJournalProps) {
  const { journalType, customPrompts, responses } = journal;
  const { i18n } = useLingui();

  const prompt = useMemo(
    () => journalPrompts.find((prompt) => prompt.id === journalType),
    [journalType]
  );

  const questions = useMemo(
    () =>
      customPrompts?.length
        ? customPrompts
        : prompt
          ? journalPromptQuestions[prompt.id].map((prompt) =>
              prompt.message ? i18n.t(prompt) : ''
            )
          : [],
    [i18n, customPrompts, prompt]
  );

  return responses?.map((response, index) =>
    response ? (
      <Stack key={index} direction="column">
        {questions[index] && (
          <Typography variant="body2" fontWeight={600} gutterBottom>
            {questions[index]}
          </Typography>
        )}
        <Markdown>{response}</Markdown>
      </Stack>
    ) : null
  );
}
