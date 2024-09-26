'use client';

import { Journal, JournalType } from '@/__generated__/API';
import { Theme } from '@mui/material/styles';
import { SxProps } from '@mui/system';
import { JournalEditor } from './journal-editor';
import { UploadedImage } from '@/components/image-upload-list/image-upload-item';
import { EditorRef } from '@/libs/editor/types';
import { setEditorContent } from '@/libs/editor/utils';
import { authStore } from '@/stores/auth-store';
import { journalStore } from '@/stores/journal-store';
import { StyledTab, StyledTabs } from '@/components/styled-tab';
import { Trans } from '@lingui/macro';
import { useLingui } from '@lingui/react';
import LoadingButton from '@mui/lab/LoadingButton';
import Button from '@mui/material/Button';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import dayjs from 'dayjs';
import { useCallback, useMemo, useRef, useState } from 'react';
import { useDebounceCallback } from 'usehooks-ts';
import { CreateJournalInput, useCreateJournal } from '../api/create';
import {
  journalPromptQuestions,
  journalPrompts
} from '../constants/journal-prompts';
import { ImageUploadList } from '@/components/image-upload-list';
import { S3Image } from '@/components/s3-image';
import Box from '@mui/material/Box';
import { absoluteFill } from '@/utils/styles';

type CreateJournalProps = {
  isLoading?: boolean;
  hideJournalPrompts?: boolean;
  hideImageUpload?: boolean;
  paperContainerStyles?: SxProps<Theme>;
  editorContainerStyles?: SxProps<Theme>;
  disableAutofocus?: boolean;
  compact?: boolean;
  parentId?: NonNullable<Journal['parentId']>;
  onCreate?(): void;
  onBeforeCreate?(): Promise<Partial<CreateJournalInput> | void | false>;
  readOnly?: boolean;
  customPrompt?: string | null;
  customPromptImage?: UploadedImage | null;
};

export function CreateJournal({
  isLoading,
  hideJournalPrompts,
  hideImageUpload,
  disableAutofocus,
  paperContainerStyles = {},
  editorContainerStyles = {},
  compact,
  parentId,
  onCreate,
  // Make editor readonly and disable submit
  readOnly,
  customPrompt,
  customPromptImage,
  onBeforeCreate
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
  const { isPending: isPendingMutation, mutateAsync } = useCreateJournal({
    onSuccess: onCreate
  });

  const isPending = isLoading || isPendingMutation;

  const isEmptyResponse = useMemo(
    () => !responses?.some?.(Boolean),
    [responses]
  );

  const disabledState = useMemo(
    () => !!readOnly || (isEmptyResponse && !images.length),
    [readOnly, images.length, isEmptyResponse]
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

    const beforeCreateInput = await onBeforeCreate?.();

    if (beforeCreateInput === false) {
      return;
    }

    await mutateAsync({
      owner: userId,
      datetime: dayjs().tz().toISOString(),
      journalType,
      responses,
      customPrompts: customPrompt
        ? [customPrompt]
        : customPrompts.map((prompt) => i18n.t(prompt)),
      images,
      parentId,
      ...beforeCreateInput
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
    onBeforeCreate,
    customPrompt,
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

  const submitButton = (
    <LoadingButton
      {...((disabledState || !isValid) && {
        disabled: true
      })}
      loading={isPending}
      onClick={handleSave}
    >
      <Trans id="journal.createSubmit">Submit</Trans>
    </LoadingButton>
  );

  return (
    <Stack spacing={2} direction="column">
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
      <Paper
        sx={[
          {
            p: 1.5,
            position: 'relative'
          },
          ...(Array.isArray(paperContainerStyles)
            ? paperContainerStyles
            : [paperContainerStyles])
        ]}
      >
        {!hideJournalPrompts && journalType !== JournalType.CUSTOM && (
          <Button
            sx={{ position: 'absolute', top: 8, right: 8, zIndex: 1 }}
            variant="text"
            onClick={() => handleTabChange(JournalType.CUSTOM)}
          >
            <Trans id="journal.clearPrompt">Clear Prompt</Trans>
          </Button>
        )}
        <Stack direction="column" spacing={2} position="relative">
          {customPrompt && (
            <Box
              sx={{
                borderRadius: 1,
                overflow: 'hidden',
                backgroundColor: 'grey.900',
                position: 'relative',
                p: 3
              }}
            >
              {customPromptImage?.s3Key && (
                <>
                  <S3Image
                    s3Key={customPromptImage.s3Key}
                    fill
                    style={{ objectFit: 'cover', zIndex: 0 }}
                  />
                  <Box
                    sx={[absoluteFill, { backgroundColor: 'rgba(0,0,0,0.5)' }]}
                  />
                </>
              )}
              {/* background is always going to be dark or image, thereby white text */}
              <Typography
                position="relative"
                zIndex={2}
                textAlign="center"
                color="white"
                fontWeight={600}
              >
                {customPrompt}
              </Typography>
            </Box>
          )}
          <Box
            sx={[
              compact ? { mt: '-8px!important', mx: '-8px!important' } : {},
              ...(Array.isArray(editorContainerStyles)
                ? editorContainerStyles
                : [editorContainerStyles])
            ]}
          >
            {questions.map((question, index, array) => {
              const prompt = i18n.t(question).trim();
              return (
                <div key={`${journalType}-${index}`}>
                  {prompt && (
                    <Typography mt={2} mb={1} variant="body2" fontWeight={600}>
                      {prompt}
                    </Typography>
                  )}
                  <JournalEditor
                    onValidate={(params) => setIsValid(params.isValid)}
                    promptCount={array.length}
                    autofocus={!disableAutofocus && index === 0}
                    editorRef={(ref) => {
                      editorRefMap.current[index] = ref;
                    }}
                    editable={!isPending && !readOnly}
                    content={responses?.[index]}
                    onChange={(response) => handleChange(index, response)}
                    onSubmit={handleSave}
                  />
                </div>
              );
            })}
          </Box>

          {hideImageUpload ? (
            <Box
              sx={
                questions.length === 1
                  ? { position: 'absolute', bottom: 8, right: 8 }
                  : {}
              }
            >
              {submitButton}
            </Box>
          ) : (
            <ImageUploadList
              feature="journal"
              value={images}
              onChange={handleImageChange}
              maxFiles={10}
            >
              {submitButton}
            </ImageUploadList>
          )}
        </Stack>
      </Paper>
    </Stack>
  );
}
