'use client';

import { Journal, JournalType } from '@/__generated__/API';
import { UploadedImage } from '@/components/image-upload-list/image-upload-item';
import { Editor } from '@/libs/editor';
import { EditorRef } from '@/libs/editor/types';
import { EDITOR_MAX_LENGTH, setEditorContent } from '@/libs/editor/utils';
import { authStore } from '@/stores/auth-store';
import { journalStore } from '@/stores/journal-store';
import { StyledTab, StyledTabs } from '@/components/styled-tab';
import { Trans } from '@lingui/macro';
import { useLingui } from '@lingui/react';
import LoadingButton from '@mui/lab/LoadingButton';
import { Theme, useMediaQuery } from '@mui/material';
import Button from '@mui/material/Button';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import dayjs from 'dayjs';
import { useCallback, useMemo, useRef, useState } from 'react';
import { useDebounceCallback } from 'usehooks-ts';
import { useCreateJournal } from '../api/create';
import {
  journalPromptQuestions,
  journalPrompts
} from '../constants/journal-prompts';
import { ImageUploadList } from '@/components/image-upload-list';

type CreateJournalProps = {
  hideJournalPrompts?: boolean;
  paperContainerStyles?: Record<string, string | number>;
  disableAutofocus?: boolean;
  parentId?: NonNullable<Journal['parentId']>;
  onCreate?(): void;
};

export function CreateJournal({
  hideJournalPrompts,
  disableAutofocus,
  paperContainerStyles = {},
  parentId,
  onCreate
}: CreateJournalProps) {
  const userId = authStore.useTracked.userId();
  const [isValid, setIsValid] = useState(false);
  const { i18n } = useLingui();
  const editorRefMap = useRef<Record<number, EditorRef | null>>({});
  const {
    responses,
    customPrompts,
    images,
    type: journalType
  } = journalStore.useTracked.getCreateByParentId(parentId);
  const setCreateData = journalStore.set.setCreateData;
  const { isPending, mutateAsync } = useCreateJournal({ onSuccess: onCreate });
  const isMobileView = useMediaQuery((theme: Theme) =>
    theme.breakpoints.down('sm')
  );

  const isEmptyResponse = useMemo(
    () => !responses?.some?.(Boolean),
    [responses]
  );

  const disabledState = useMemo(
    () => isEmptyResponse && !images.length,
    [images.length, isEmptyResponse]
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
        setCreateData(
          {
            customPrompts: [growthPrompts[randomIndex]],
            responses: ['']
          },
          parentId
        );
      } else {
        setCreateData(
          {
            customPrompts: [],
            responses: new Array(journalPromptQuestions[input].length).fill('')
          },
          parentId
        );
      }
    },
    [parentId, setCreateData]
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
        setCreateData({ type: newJournalType }, parentId);
        resetResponses(newJournalType);
      }
    },
    [i18n, isEmptyResponse, parentId, resetResponses, setCreateData]
  );

  const handleSave = useCallback(async () => {
    if (disabledState || !isValid) return;
    await mutateAsync({
      owner: userId,
      datetime: dayjs().tz().toISOString(),
      journalType,
      responses,
      customPrompts: customPrompts.map((prompt) => i18n.t(prompt)),
      images,
      parentId
    });
    setCreateData(
      {
        type: JournalType.CUSTOM,
        images: []
      },
      parentId
    );
    resetResponses(JournalType.CUSTOM);
  }, [
    disabledState,
    isValid,
    mutateAsync,
    userId,
    journalType,
    responses,
    customPrompts,
    images,
    parentId,
    setCreateData,
    resetResponses,
    i18n
  ]);

  const handleImageChange = (
    callback: (prevState: UploadedImage[]) => UploadedImage[]
  ) => {
    setCreateData({ images: callback(images) }, parentId);
  };

  const handleChange = useDebounceCallback(
    (index: number, response: string) => {
      journalStore.set.setCreateIndexedResponse(index, response, parentId);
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
                  autofocus={!disableAutofocus && index === 0}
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

          <Stack
            sx={{
              width: '100%',
              alignItems: 'end',
              flexDirection: isMobileView ? 'column' : 'row',
              justifyContent: 'space-between'
            }}
          >
            <ImageUploadList
              feature="journal"
              value={images}
              onChange={handleImageChange}
              maxFiles={10}
            />
            <LoadingButton
              {...((disabledState || !isValid) && {
                disabled: true
              })}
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
