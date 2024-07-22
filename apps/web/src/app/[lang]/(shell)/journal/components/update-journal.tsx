'use client';

import { JournalImageInput } from '@/__generated__/API';
import { remove } from '@aws-amplify/storage';
import differenceBy from 'lodash-es/differenceBy';
import compact from 'lodash-es/compact';
import { useUpdateJournal } from '../api/update';
import { JournalItem } from '../api/types';
import { Trans } from '@lingui/macro';
import { useLingui } from '@lingui/react';
import LoadingButton from '@mui/lab/LoadingButton';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { useCallback, useMemo, useState } from 'react';
import { useDebounceCallback } from 'usehooks-ts';
import {
  journalPromptQuestions,
  journalPrompts
} from '../constants/journal-prompts';
import { JournalEditor } from './journal-editor';
import { ImageUploadList } from '@/components/image-upload-list';

type UpdateJournalProps = {
  journal: JournalItem;
  onCancel?: () => void;
  onFinish?: () => void;
  onCancelOrFinish?: () => void;
};

export function UpdateJournal({
  journal,
  onFinish,
  onCancelOrFinish,
  onCancel
}: UpdateJournalProps) {
  const { journalType, customPrompts, id } = journal;

  const { i18n } = useLingui();
  const [responses, setResponses] = useState<string[]>(
    (journal.responses?.slice() ?? []) as string[]
  );
  const [images, setImages] = useState<JournalImageInput[]>(
    compact(journal.images)
  );

  const { isPending, mutateAsync } = useUpdateJournal();

  const isEmptyResponse = useMemo(
    () => !responses?.some?.(Boolean),
    [responses]
  );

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
              i18n.t(prompt).trim()
            )
          : [],
    [i18n, customPrompts, prompt]
  );

  const handleUpdate = useCallback(async () => {
    await mutateAsync({
      id,
      responses,
      images
    });
    const deletedImages = differenceBy(
      compact(journal.images),
      images,
      's3Key'
    );
    if (deletedImages.length) {
      void Promise.all(
        deletedImages.map((image) => remove({ path: image.s3Key }))
      );
    }
    onFinish?.();
    onCancelOrFinish?.();
  }, [
    id,
    images,
    journal.images,
    mutateAsync,
    onCancelOrFinish,
    onFinish,
    responses
  ]);

  const handleCancel = async () => {
    onCancel?.();
    onCancelOrFinish?.();
  };

  const handleChange = useDebounceCallback(
    (index: number, response: string) => {
      setResponses((responses) => {
        responses = responses || [];
        responses[index] = response;
        return responses;
      });
    },
    200
  );

  return (
    <Stack direction="column" spacing={3}>
      {questions.map((question, index, array) => (
        <Stack key={`${journalType}-${index}`} direction="column">
          {question && (
            <Typography variant="body2" fontWeight={600}>
              {question}
            </Typography>
          )}
          <JournalEditor
            size={array.length > 1 ? 'small' : 'medium'}
            readOnly={isPending}
            value={responses?.[index]}
            onChange={(response) => handleChange(index, response)}
          />
        </Stack>
      ))}
      <ImageUploadList
        skipDelete
        feature="journal"
        value={images}
        onChange={setImages}
      />
      <Stack justifyContent="flex-end">
        <Button
          disabled={isEmptyResponse || isPending}
          variant="text"
          onClick={handleCancel}
          color="inherit"
          size="small"
        >
          <Trans id="journal.cancel">Cancel</Trans>
        </Button>
        <LoadingButton
          disabled={isEmptyResponse}
          loading={isPending}
          onClick={handleUpdate}
        >
          <Trans id="journal.update">Update</Trans>
        </LoadingButton>
      </Stack>
    </Stack>
  );
}
