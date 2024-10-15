import { ImageAddElement } from '@/components/forms/image-add-element/image-add-element';
import { RichTextElement } from '@/components/forms/rich-text-element';
import { Trans } from '@lingui/macro';
import LoadingButton from '@mui/lab/LoadingButton';
import {
  Backdrop,
  Box,
  Card,
  CardContent,
  Grid,
  LinearProgress
} from '@mui/material';
import { LocalizationProvider } from '@mui/x-date-pickers';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import Link from 'next/link';
import {
  FormContainer,
  TextFieldElement,
  SelectElement,
  useForm
} from 'react-hook-form-mui';
import { DateTimePickerElement } from 'react-hook-form-mui/date-pickers';
import { AgendaTemplateSelector } from '../create/components/agenda-template-selector';
import { VisibilityToggleElement } from '../create/components/visibility-toggle-element';
import { TimezoneLabel } from './timezone-label';
import { EntityVisibility } from '@/__generated__/API';
import useStableCallback from '@/hooks/use-stable-callback';
import { yupResolver } from '@hookform/resolvers/yup';
import { useLingui } from '@lingui/react';
import dayjs, { Dayjs } from 'dayjs';
import { useMemo, useEffect } from 'react';
import * as yup from 'yup';
import { ImageFile } from '@/utils/compress-image';
import { EntityItem } from '@/api/entities/types';
import { MeetupSelectedSet } from '../api/get/query-options';

const TITLE_MAX_LENGTH = 100;
const AGENDA_MAX_LENGTH = 2000;

export type CreateEditMeetupFormProps = {
  meetup?: MeetupSelectedSet;
  isEdit?: boolean;
  isSubmitting?: boolean;
  isUploadingThumbnail?: boolean;
  onSubmit(data: CreateEditMeetupRoomFormValues): void | Promise<void>;
};

export type CreateEditMeetupRoomFormValues = {
  title: string;
  agenda: string;
  duration: number;
  visibility: EntityVisibility;
  startTime: Dayjs;
  thumbnail: null | ImageFile;
};

export function CreateEditMeetupForm({
  meetup,
  isEdit,
  onSubmit,
  isSubmitting,
  isUploadingThumbnail
}: CreateEditMeetupFormProps) {
  // Default values for the form
  const defaultValues: CreateEditMeetupRoomFormValues = {
    title: meetup?.title || '',
    agenda: meetup?.agenda || '',
    duration: meetup?.duration || 30,
    visibility: EntityVisibility.PUBLIC,
    startTime: meetup?.startTime
      ? dayjs.utc(meetup.startTime).tz()
      : dayjs.tz(),
    // Non editable - no need to fetch & create image file for existing meetup
    thumbnail: null
  };

  const lingui = useLingui();

  // Validation schema
  const resolver = useMemo(() => {
    const thumbnailRule = yup
      .mixed<NonNullable<CreateEditMeetupRoomFormValues['thumbnail']>>()
      .defined();
    const schema: yup.ObjectSchema<CreateEditMeetupRoomFormValues> = yup.object(
      {
        title: yup
          .string()
          .defined()
          .required(lingui.i18n.t('validations.required'))
          .max(
            TITLE_MAX_LENGTH,
            lingui.i18n.t({
              id: `validations.max-length`,
              values: { maxLength: TITLE_MAX_LENGTH }
            })
          ),
        agenda: yup
          .string()
          .defined()
          .required(lingui.i18n.t('validations.required'))
          .max(
            AGENDA_MAX_LENGTH,
            lingui.i18n.t({
              id: `validations.max-length`,
              values: { maxLength: AGENDA_MAX_LENGTH }
            })
          ),
        duration: yup.number().defined().integer().oneOf([30, 60]),
        visibility: yup
          .mixed<EntityVisibility>()
          .defined()
          .oneOf([EntityVisibility.PUBLIC, EntityVisibility.PRIVATE]),
        // For typings. Can be used to add validations
        startTime: yup.mixed<Dayjs>().defined(),
        thumbnail: isEdit
          ? thumbnailRule.nullable()
          : thumbnailRule.required(lingui.i18n.t('validations.required'))
      }
    );

    return yupResolver(schema);
  }, [isEdit, lingui.i18n]);

  const formContext = useForm({
    // Initialize form context
    defaultValues,
    resolver: resolver,
    mode: 'all'
  });

  const onBeforeUnload = useStableCallback(() => {
    if (formContext.formState.isDirty) {
      return confirm(
        lingui.i18n.t({
          id: 'meetups.create-edit.unsaved-changes',
          message:
            'You have some unsaved changes. Are you sure you want to leave?'
        })
      );
    }
  });

  useEffect(() => {
    window.addEventListener('beforeunload', onBeforeUnload);
    return () => {
      window.removeEventListener('beforeunload', onBeforeUnload);
    };
  }, [onBeforeUnload]);

  return (
    <Card>
      <CardContent
        sx={{
          p: (theme) => ({
            xs: theme.spacing(2),
            md: theme.spacing(4, 6)
          })
        }}
      >
        <FormContainer formContext={formContext} onSuccess={onSubmit}>
          <Box
            gap={3}
            display={'flex'}
            flexDirection={'column'}
            margin={'auto'}
          >
            <TextFieldElement
              name={'title'}
              placeholder={lingui.i18n.t({
                id: 'meetups.create-edit.title.placeholder',
                message: 'Your meetup title'
              })}
              label={lingui.i18n.t({
                id: 'meetups.create-edit.title.label',
                message: 'Title'
              })}
              helperText={lingui.i18n.t({
                id: 'meetups.create-edit.title.helperText',
                message:
                  'A good title immediately gives people a clear idea of what the meetup is about'
              })}
              InputLabelProps={{ shrink: true }}
            />
            {!isEdit && <VisibilityToggleElement />}
            <Grid container spacing={3}>
              {!isEdit && (
                <Grid item xs={12} sm={6}>
                  <LocalizationProvider dateAdapter={AdapterDayjs}>
                    <DateTimePickerElement
                      name={'startTime'}
                      label={
                        <>
                          {lingui.i18n.t({
                            id: `meetups.create-edit.date.label`,
                            message: 'Start Time'
                          })}
                          <TimezoneLabel />
                        </>
                      }
                      disablePast
                      inputProps={{
                        fullWidth: true,
                        InputLabelProps: {
                          shrink: true
                        }
                      }}
                    />
                  </LocalizationProvider>
                </Grid>
              )}
              <Grid item xs={12} sm={6}>
                <SelectElement
                  name={'duration'}
                  fullWidth
                  label={lingui.i18n.t({
                    id: `meetups.create-edit.duration.label`,
                    message: 'Duration'
                  })}
                  options={[
                    {
                      id: 30,
                      label: (
                        <Trans
                          id={'meetups.create-edit.duration.thirty-minutes'}
                        >
                          30 Minutes
                        </Trans>
                      )
                    },
                    {
                      id: 60,
                      label: (
                        <Trans
                          id={'meetups.create-edit.duration.sixty-minutes'}
                        >
                          60 Minutes
                        </Trans>
                      )
                    }
                  ]}
                />
              </Grid>
            </Grid>
            <RichTextElement
              name={'agenda'}
              label={lingui.i18n.t({
                id: 'meetups.create-edit.agenda.label',
                message: 'Agenda'
              })}
              helperText={
                <>
                  <Trans id="meetups.create-edit.agenda.helperText.content">
                    Research shows that having an agenda can make the meeting
                    more efficient and participants will get the most of it.
                  </Trans>{' '}
                  <Link
                    target={'_blank'}
                    href={'https://brendon.com/blog/reclaim-your-agenda/'}
                  >
                    <Trans id="meetups.create-edit.agenda.helperText.link">
                      Learn more
                    </Trans>
                  </Link>
                </>
              }
              editorControls={(setContent) => (
                <AgendaTemplateSelector
                  onClick={(templateContent) => {
                    setContent(templateContent);
                  }}
                />
              )}
            />
            {!isEdit && (
              <Box>
                <ImageAddElement
                  isUploading={isUploadingThumbnail}
                  name={'thumbnail'}
                  uploadResizeImageProps={{
                    aspectRatio: 16 / 9,
                    cropShape: 'rect'
                  }}
                  label={lingui.i18n.t({
                    id: 'meetups.create.thumbnail.label',
                    message: 'Image'
                  })}
                  helperText={lingui.i18n.t({
                    id: 'meetups.create.thumbnail.helperText',
                    message: 'Add a thumbnail photo to your Meetup'
                  })}
                />
              </Box>
            )}
            <LoadingButton
              type="submit"
              variant="contained"
              color="primary"
              loading={isSubmitting}
              disabled={isUploadingThumbnail}
              sx={{ alignSelf: 'center', minWidth: 240 }}
            >
              {isEdit ? (
                <Trans id={'meetups.create-edit.schedule.edit-label'}>
                  Edit Meetup
                </Trans>
              ) : (
                <Trans id={'meetups.create-edit.schedule.create-label'}>
                  Schedule Meetup
                </Trans>
              )}
            </LoadingButton>
          </Box>
        </FormContainer>
      </CardContent>
    </Card>
  );
}
