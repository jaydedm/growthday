'use client';

import { JournalImageInput } from '@/__generated__/API';
import { useUpdatedValue } from '@/hooks/use-updated-value';
import { Editor } from '@/libs/editor';
import { EditorRef } from '@/libs/editor/types';
import { EDITOR_MAX_LENGTH, setEditorContent } from '@/libs/editor/utils';
import { journalStore } from '@/stores/journal-store';
import { remove } from '@aws-amplify/storage';
import differenceBy from 'lodash-es/differenceBy';
import compact from 'lodash-es/compact';
import { useDebounceCallback } from 'usehooks-ts';
import { useUpdateJournal } from '../api/update';
import { JournalItem } from '../api/types';
import { Trans } from '@lingui/macro';
import { useLingui } from '@lingui/react';
import LoadingButton from '@mui/lab/LoadingButton';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  journalPromptQuestions,
  journalPrompts
} from '../constants/journal-prompts';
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
  const [isValid, setIsValid] = useState(false);
  const { journalType, customPrompts, id } = journal;
  const editorRefMap = useRef<Record<number, EditorRef | null>>({});
  const { i18n } = useLingui();

  const existingResponses = (journal.responses?.slice() ?? []) as string[];
  const draftJournal = journalStore.useTracked.update()[id];
  const responses = draftJournal?.responses || existingResponses;

  const setUpdateResponses = journalStore.set.setUpdateResponses;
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
    // clear localstorage on successful save
    resetUpdateResponses(id);
  }, [
    isValid,
    isEmptyResponse,
    id,
    images,
    journal.images,
    mutateAsync,
    onCancelOrFinish,
    onFinish,
    responses,
    resetUpdateResponses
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

  // Reset to existing journal responses
  const handleReset = () => {
    setUpdateResponses(id, existingResponses);
    try {
      existingResponses.forEach((response, index) => {
        setEditorContent(editorRefMap.current[index]?.editor, response);
      });
    } catch {}
  };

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

  return (
    <Stack direction="column" spacing={3}>
      {questions.map((question, index, array) => (
        <Stack key={`${journalType}-${index}`} direction="column">
          {question && (
            <Typography variant="body2" fontWeight={600}>
              {question}
            </Typography>
          )}
          <Editor
            onValidate={(params) => setIsValid(params.isValid)}
            maxLength={Math.floor(EDITOR_MAX_LENGTH / array.length)}
            minRows={array.length > 1 ? 2 : 4}
            placeholder={i18n.t({
              id: 'journal.updatePlaceholder',
              message: 'Write your thoughts...'
            })}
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
      <ImageUploadList
        skipDelete
        feature="journal"
        value={images}
        onChange={setImages}
        maxFiles={10}
      />
      <Stack justifyContent="flex-end">
        <Button
          disabled={isPending}
          variant="outlined"
          onClick={handleReset}
          color="inherit"
          size="small"
        >
          <Trans id="journal.reset">Reset</Trans>
        </Button>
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
    </Stack>
  );
}
