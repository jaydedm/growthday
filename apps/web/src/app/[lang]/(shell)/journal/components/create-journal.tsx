'use client';

import { Journal, JournalType } from '@/__generated__/API';
import { CloseButton } from '@/components/close-button';
import { ImageUploadList } from '@/components/image-upload-list';
import { UploadedImage } from '@/components/image-upload-list/image-upload-item';
import { StyledTab, StyledTabs } from '@/components/styled-tab';
import { Entitlement } from '@/entitlements/enums';
import { useUpsellOffering } from '@/entitlements/hooks/use-upsell-offering';
import { EditorRef } from '@/libs/editor/types';
import { setEditorContent } from '@/libs/editor/utils';
import { useAuthStore } from '@/stores/auth-store-provider';
import { journalStore } from '@/stores/journal-store';
import { Trans } from '@lingui/macro';
import { useLingui } from '@lingui/react';
import ShuffleOutlinedIcon from '@mui/icons-material/ShuffleOutlined';
import LoadingButton from '@mui/lab/LoadingButton';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Collapse from '@mui/material/Collapse';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import { Theme } from '@mui/material/styles';
import Typography from '@mui/material/Typography';
import { SxProps } from '@mui/system';
import dayjs from 'dayjs';
import { MouseEvent, useCallback, useMemo, useRef, useState } from 'react';
import { useDebounceCallback } from 'usehooks-ts';
import { CreateJournalInput, useCreateJournal } from '../api/create';
import {
  journalPromptQuestions,
  journalPrompts
} from '../constants/journal-prompts';
import { JournalEditor } from './journal-editor';
import { LockOutlined } from '@mui/icons-material';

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
  requiredEntitlements?: Entitlement[];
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
  requiredEntitlements = [
    Entitlement.STARTER,
    Entitlement.PRO,
    Entitlement.MASTERY
  ],
  onBeforeCreate
}: CreateJournalProps) {
  const authStore = useAuthStore();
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

  const { isEntitled, showUpsell } = useUpsellOffering({
    requiredEntitlements
  });

  const isPending = isLoading || isPendingMutation;

  const isEmptyResponse = useMemo(
    () => !responses?.some?.(Boolean),
    [responses]
  );

  const disabledState = useMemo(
    () => !isEntitled || !!readOnly || (isEmptyResponse && !images.length),
    [isEntitled, readOnly, isEmptyResponse, images.length]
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
    (
      event: MouseEvent<HTMLDivElement | HTMLButtonElement>,
      newJournalType: JournalType
    ) => {
      event.stopPropagation();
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
    if (isEntitled) {
      setCreateData({ images: callback(images) }, parentId);
    }
  };

  const handleChange = useDebounceCallback(
    (index: number, response: string) => {
      if (isEntitled) {
        journalStore.set.setCreateIndexedResponse(index, response, parentId);
      }
    },
    200
  );

  const submitButton = (
    <LoadingButton
      startIcon={!isEntitled && <LockOutlined />}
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
    <Stack
      spacing={2}
      direction="column"
      sx={[!isEntitled && { cursor: 'pointer' }]}
      onClick={(e) => {
        if (!isEntitled) {
          e.stopPropagation();
          showUpsell();
        }
      }}
    >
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
                onMouseDown={(event: React.MouseEvent) => {
                  event.preventDefault();
                  event.stopPropagation();
                }}
                onClick={(event) => handleTabChange(event, id)}
                icon={<Icon />}
                iconPosition="start"
                data-testid={`journal-tab-${id}`}
                sx={{
                  '&.Mui-selected': {
                    cursor: 'default'
                  }
                }}
                label={
                  <>
                    {i18n.t(title)}
                    <Collapse
                      sx={{ ml: 0.5, mr: -0.5, my: -1 }}
                      orientation="horizontal"
                      in={
                        journalType !== JournalType.CUSTOM && id === journalType
                      }
                    >
                      <CloseButton
                        data-testid={`clear-prompt-${id}`}
                        onClick={(event) =>
                          handleTabChange(event, JournalType.CUSTOM)
                        }
                        component="span"
                        sx={{ svg: { fontSize: '1.25rem' } }}
                      />
                    </Collapse>
                  </>
                }
              />
            ))}
          <StyledTab value={JournalType.CUSTOM} className="hidden" />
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
        <Stack direction="column" spacing={2} position="relative">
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
                    <Stack
                      alignItems="flex-start"
                      justifyContent="space-between"
                      mt={2}
                      mb={1}
                      pl={1}
                    >
                      <Typography variant="body2" fontWeight={600}>
                        {prompt}
                      </Typography>
                      {journalType === JournalType.GROWTH_PROMPT &&
                        index === 0 && (
                          <div>
                            <Button
                              size="small"
                              startIcon={<ShuffleOutlinedIcon />}
                              variant="text"
                              data-testid="regenerate-prompt"
                              sx={{ flexShrink: 0, mt: -1, px: 1 }}
                              onClick={(event) =>
                                handleTabChange(event, journalType)
                              }
                            >
                              <Trans id="journal.regenerate">Regenerate</Trans>
                            </Button>
                          </div>
                        )}
                    </Stack>
                  )}
                  <JournalEditor
                    onValidate={(params) => setIsValid(params.isValid)}
                    promptCount={array.length}
                    autofocus={!disableAutofocus && index === 0}
                    editorRef={(ref) => {
                      editorRefMap.current[index] = ref;
                    }}
                    editable={isEntitled && !isPending && !readOnly}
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
              sx={{
                display: 'flex',
                justifyContent: {
                  xs: 'flex-end',
                  sm: 'flex-end',
                  md: 'unset'
                },
                position: {
                  xs: 'static',
                  sm: 'static',
                  md: questions.length === 1 ? 'absolute' : 'unset'
                },
                bottom: {
                  md: questions.length === 1 ? 8 : 'unset'
                },
                right: {
                  md: questions.length === 1 ? 8 : 'unset'
                },
                mt: {
                  xs: 2,
                  sm: 2,
                  md: 0
                }
              }}
            >
              {submitButton}
            </Box>
          ) : (
            <ImageUploadList
              enablePrivacy
              feature="journal"
              value={images}
              onChange={handleImageChange}
              addDisabled={!isEntitled}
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
