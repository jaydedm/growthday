import { RenderHTML } from '@/libs/editor/html';
import Stack from '@mui/material/Stack';
import compact from 'lodash-es/compact';
import {
  journalPromptQuestions,
  journalPrompts
} from '../constants/journal-prompts';
import { useLingui } from '@lingui/react';
import { useMemo } from 'react';
import { JournalItem } from '../api/types';
import Typography from '@mui/material/Typography';
import { ImageUploadList } from '@/components/image-upload-list';
import { Marker } from 'react-mark.js';

export type RenderJournalProps = {
  journal: JournalItem;
  query?: string;
};

export function RenderJournal({ query, journal }: RenderJournalProps) {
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
          <Stack key={index} direction="column">
            {questions[index] && (
              <Typography variant="body2" fontWeight={600} gutterBottom>
                {questions[index]}
              </Typography>
            )}
            <Marker mark={query} options={{ separateWordSearch: false }}>
              <RenderHTML>{response}</RenderHTML>
            </Marker>
          </Stack>
        ) : null
      )}
      <ImageUploadList feature="journal" value={compact(journal.images)} />
    </Stack>
  );
}
