'use client';

import { JournalImageInput } from '@/__generated__/API';
import { ImageUploadList } from '@/components/image-upload-list';
import { useUpdatedValue } from '@/hooks/use-updated-value';
import { EditorRef } from '@/libs/editor/types';
import { journalStore } from '@/stores/journal-store';
import { remove } from '@aws-amplify/storage';
import { Trans } from '@lingui/macro';
import { useLingui } from '@lingui/react';
import LoadingButton from '@mui/lab/LoadingButton';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import compact from 'lodash-es/compact';
import differenceBy from 'lodash-es/differenceBy';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useDebounceCallback } from 'usehooks-ts';
import { useUpdateJournal } from '../api/update';
import {
  journalPromptQuestions,
  journalPrompts
} from '../constants/journal-prompts';
import { JournalItem } from '../types';
import { JournalEditor } from './journal-editor';

type UpdateJournalProps = {
  journal: JournalItem;
  onCancel?: () => void;
  onFinish?: () => void;
  onCancelOrFinish?: () => void;
  hideJournalPrompt?: boolean;
  hideImageUpload?: boolean;
};

export function UpdateJournal({
  journal,
  onFinish,
  onCancelOrFinish,
  onCancel,
  hideJournalPrompt,
  hideImageUpload
}: UpdateJournalProps) {
  const [isValid, setIsValid] = useState(false);
  const { journalType, customPrompts, id } = journal;
  const editorRefMap = useRef<Record<number, EditorRef | null>>({});
  const { i18n } = useLingui();

  const existingResponses = useMemo(
    () => (journal.responses?.slice() ?? []) as string[],
    [journal.responses]
  );
  const draftJournal = journalStore.useTracked.update()[id];
  const responses = draftJournal?.responses || existingResponses;

  const resetUpdateResponses = journalStore.set.resetUpdateResponses;

  const responsesRef = useUpdatedValue<string[]>(responses ?? []);
  const [images, setImages] = useState<JournalImageInput[]>(
    compact(journal.images)
  );

  const { isPending, mutateAsync } = useUpdateJournal();

  const isEmptyResponse = useMemo(
    () => !responses?.some?.(Boolean) && !images.length,
    [responses, images]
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
    if (isEmptyResponse || !isValid) return;

    // Ensure responses array merges with existing ones
    const updatedResponses = existingResponses.map((_, index) =>
      responses[index] !== undefined
        ? responses[index]
        : (existingResponses[index] ?? '')
    );

    await mutateAsync({
      id,
      responses: updatedResponses,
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
    // clear localstorage on successful save
    resetUpdateResponses(id);
  }, [
    isEmptyResponse,
    isValid,
    existingResponses,
    mutateAsync,
    id,
    images,
    journal.images,
    onFinish,
    onCancelOrFinish,
    resetUpdateResponses,
    responses
  ]);

  const handleCancel = async () => {
    onCancel?.();
    onCancelOrFinish?.();
    // clear localstorage on manually cancelling the entry
    resetUpdateResponses(id);
  };

  const handleChange = useDebounceCallback(
    (index: number, response: string) => {
      journalStore.set.setUpdateIndexedResponse(id, index, response);
    },
    200
  );

  // Clear localstorage if user response haven't changed
  useEffect(
    () => () => {
      const hasChanged = responsesRef.current.some(
        (response, index) => existingResponses[index] !== response
      );
      if (!hasChanged) {
        resetUpdateResponses(id);
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  const actions = (
    <Stack justifyContent="flex-end">
      <Button
        disabled={isPending}
        variant="text"
        onClick={handleCancel}
        color="inherit"
        size="small"
      >
        <Trans id="journal.cancel">Cancel</Trans>
      </Button>
      <LoadingButton
        {...((isEmptyResponse || !isValid) && { disabled: true })}
        loading={isPending}
        onClick={handleUpdate}
      >
        <Trans id="journal.update">Update</Trans>
      </LoadingButton>
    </Stack>
  );

  return (
    <Stack direction="column" spacing={3}>
      {questions.map((question, index, array) => (
        <Stack key={`${journalType}-${index}`} direction="column">
          {!hideJournalPrompt && question && (
            <Typography variant="body2" fontWeight={600}>
              {question}
            </Typography>
          )}
          <JournalEditor
            onEscape={handleCancel}
            onValidate={(params) => setIsValid(params.isValid)}
            promptCount={array.length}
            editorRef={(ref) => {
              editorRefMap.current[index] = ref;
            }}
            autofocus={index === 0}
            editable={!isPending}
            content={responses?.[index]}
            onChange={(response) => handleChange(index, response)}
            onSubmit={handleUpdate}
          />
        </Stack>
      ))}
      {hideImageUpload ? (
        actions
      ) : (
        <ImageUploadList
          enablePrivacy
          skipDelete
          feature="journal"
          value={images}
          onChange={setImages}
          maxFiles={10}
        >
          {actions}
        </ImageUploadList>
      )}
    </Stack>
  );
}
