'use client';

import { JournalImageInput, JournalType } from '@/__generated__/API';
import { Editor } from '@/libs/editor';
import { EditorRef } from '@/libs/editor/types';
import { EDITOR_MAX_LENGTH, setEditorContent } from '@/libs/editor/utils';
import { StyledTab, StyledTabs } from './styled-tab';
import { MessageDescriptor } from '@lingui/core';
import { Trans } from '@lingui/macro';
import { useLingui } from '@lingui/react';
import LoadingButton from '@mui/lab/LoadingButton';
import Button from '@mui/material/Button';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import dayjs from 'dayjs';
import { useCallback, useMemo, useRef, useState } from 'react';
import { useDebounceCallback, useLocalStorage } from 'usehooks-ts';
import { useCreateJournal } from '../api/create';
import {
  journalPromptQuestions,
  journalPrompts
} from '../constants/journal-prompts';
import { ImageUploadList } from '@/components/image-upload-list';

type CreateJournalProps = {
  hideJournalPrompts?: boolean;
  paperContainerStyles?: Record<string, string | number>;
};

export function CreateJournal({
  hideJournalPrompts,
  paperContainerStyles = {}
}: CreateJournalProps) {
  const [isValid, setIsValid] = useState(false);
  const { i18n } = useLingui();
  const editorRefMap = useRef<Record<number, EditorRef | null>>({});
  const [responses, setResponses] = useLocalStorage<string[]>(
    'create-new-journal',
    []
  );
  const [journalType, setJournalType] = useLocalStorage<JournalType>(
    'create-new-journal-type',
    JournalType.CUSTOM
  );
  const [customPrompts, setCustomPrompts] = useLocalStorage<
    MessageDescriptor[]
  >('create-new-journal-custom-prompts', []);
  const [images, setImages] = useLocalStorage<JournalImageInput[]>(
    'create-new-journal-images',
    []
  );
  const { isPending, mutateAsync } = useCreateJournal();

  const isEmptyResponse = useMemo(
    () => !responses?.some?.(Boolean),
    [responses]
  );

  const questions = useMemo(
    () =>
      customPrompts?.length
        ? customPrompts
        : journalPromptQuestions[journalType],
    [customPrompts, journalType]
  );

  const resetResponses = useCallback(
    (input: JournalType) => {
      try {
        Object.values(editorRefMap.current).forEach((ref) => {
          setEditorContent(ref?.editor);
        });
      } catch {}
      if (input === JournalType.GROWTH_PROMPT) {
        const growthPrompts = journalPromptQuestions[JournalType.GROWTH_PROMPT];
        const randomIndex = Math.floor(Math.random() * growthPrompts.length);
        setCustomPrompts([growthPrompts[randomIndex]]);
        setResponses(['']);
      } else {
        setCustomPrompts([]);
        setResponses(new Array(journalPromptQuestions[input].length).fill(''));
      }
    },
    [setCustomPrompts, setResponses, editorRefMap]
  );

  const handleTabChange = useCallback(
    (newJournalType: JournalType) => {
      if (
        isEmptyResponse ||
        window.confirm(
          i18n.t({
            id: 'journal.unsavedWarning',
            message:
              'By switching your prompt, all written content will be removed. Would you like to proceed?'
          })
        )
      ) {
        setJournalType(newJournalType);
        resetResponses(newJournalType);
      }
    },
    [i18n, isEmptyResponse, resetResponses, setJournalType]
  );

  const handleSave = useCallback(async () => {
    if (isEmptyResponse || !isValid) return;
    await mutateAsync({
      datetime: dayjs().tz().toISOString(),
      journalType,
      responses,
      customPrompts: customPrompts.map((prompt) => i18n.t(prompt)),
      images
    });
    setImages([]);
    setJournalType(JournalType.CUSTOM);
    resetResponses(JournalType.CUSTOM);
  }, [
    isValid,
    isEmptyResponse,
    mutateAsync,
    journalType,
    responses,
    customPrompts,
    images,
    setImages,
    setJournalType,
    resetResponses,
    i18n
  ]);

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
    <Stack direction="column">
      {!hideJournalPrompts && (
        <StyledTabs
          value={journalType}
          variant="scrollable"
          scrollButtons="auto"
        >
          {journalPrompts
            .filter((tab) => !tab.isHidden)
            .map(({ title, icon: Icon, id }) => (
              <StyledTab
                key={id}
                value={id}
                onClick={() => handleTabChange(id)}
                icon={<Icon />}
                iconPosition="start"
                label={i18n.t(title)}
              />
            ))}
        </StyledTabs>
      )}
      <Paper sx={{ p: 3, position: 'relative', ...paperContainerStyles }}>
        {journalType !== JournalType.CUSTOM && (
          <Button
            sx={{ position: 'absolute', top: 16, right: 16 }}
            variant="text"
            onClick={() => handleTabChange(JournalType.CUSTOM)}
          >
            <Trans id="journal.clearPrompt">Clear Prompt</Trans>
          </Button>
        )}
        <Stack direction="column" spacing={3}>
          {questions.map((question, index, array) => {
            const prompt = i18n.t(question).trim();
            return (
              <Stack key={`${journalType}-${index}`} direction="column">
                {prompt && (
                  <Typography
                    sx={index === 0 ? { pr: 12 } : {}}
                    variant="body2"
                    fontWeight={600}
                  >
                    {prompt}
                  </Typography>
                )}
                <Editor
                  onValidate={(params) => setIsValid(params.isValid)}
                  maxLength={Math.floor(EDITOR_MAX_LENGTH / array.length)}
                  minRows={array.length > 1 ? 2 : 4}
                  placeholder={i18n.t({
                    id: 'journal.createPlaceholder',
                    message: 'Write your thoughts...'
                  })}
                  autofocus={index === 0}
                  editorRef={(ref) => {
                    editorRefMap.current[index] = ref;
                  }}
                  editable={!isPending}
                  content={responses?.[index]}
                  onChange={(response) => handleChange(index, response)}
                  onSubmit={handleSave}
                />
              </Stack>
            );
          })}
          <ImageUploadList
            feature="journal"
            value={images}
            onChange={setImages}
            maxFiles={10}
          />
          <Stack justifyContent="flex-end">
            <LoadingButton
              {...((isEmptyResponse || !isValid) && { disabled: true })}
              loading={isPending}
              onClick={handleSave}
              size="large"
            >
              <Trans id="journal.createSubmit">Submit</Trans>
            </LoadingButton>
          </Stack>
        </Stack>
      </Paper>
    </Stack>
  );
}
