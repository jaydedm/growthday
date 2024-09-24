'use client';
import React, { useEffect, useMemo } from 'react';
import {
  Typography,
  Box,
  Card,
  CardContent,
  Link,
  Grid,
  FormControl,
  FormHelperText
} from '@mui/material';
import { useCreateMeetup } from '../api/create';
import { useLingui } from '@lingui/react';
import useStableCallback from '@/hooks/use-stable-callback';
import { snackbarStore } from '@/stores/snackbar-store';
import LoadingButton from '@mui/lab/LoadingButton';
import { useRouter } from 'next/navigation';
import { PageLayout } from '@/components/layouts/page-layout';
import { Trans } from '@lingui/macro';
import {
  CreateMeetupMutationVariables,
  CreateMeetupVisibility,
  EntityVisibility
} from '@/__generated__/API';
import * as yup from 'yup';
import { yupResolver } from '@hookform/resolvers/yup';
import {
  FormContainer,
  TextFieldElement,
  useForm,
  SelectElement,
  SwitchElement
} from 'react-hook-form-mui';
import dayjs, { Dayjs } from 'dayjs';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { useGetCurrentUserProfile } from '../../profile/api/user-profile/read/client';
import { RichTextElement } from '@/components/forms/rich-text-element/rich-text-element';
import { DateTimePickerElement } from 'react-hook-form-mui/date-pickers';
import { ImageAddElement } from '@/components/forms/image-add-element/image-add-element';
import { ImageFile } from '@/utils/compress-image';
import { TimezoneLabel } from '@/app/[lang]/(shell)/meetups/create/components/timezone-label';
import { VisibilityToggleElement } from '@/app/[lang]/(shell)/meetups/create/components/visibility-toggle-element';
import { AgendaTemplateSelector } from '@/app/[lang]/(shell)/meetups/create/components/agenda-template-selector';
import { useCreateAndUploadCdnImage } from '@/api/cdn/create';

export type CreateMeetupRoomFormValues = {
  title: string;
  agenda: string;
  duration: number;
  visibility: Omit<EntityVisibility, 'UNLISTED'>;
  startTime: Dayjs;
  thumbnail: null | ImageFile;
};

/**
 * Component for creating a new meetup room
 */
const CreateMeetupRoom = () => {
  // Default values for the form
  const defaultValues: CreateMeetupRoomFormValues = {
    title: '',
    agenda: '',
    duration: 30,
    visibility: EntityVisibility.PUBLIC,
    startTime: dayjs.tz(),
    thumbnail: null
  };
  const lingui = useLingui();

  // Validation schema
  const resolver = useMemo(() => {
    const schema: yup.ObjectSchema<CreateMeetupRoomFormValues> = yup.object({
      title: yup
        .string()
        .defined()
        .required(lingui.i18n.t('validations.required')),
      agenda: yup
        .string()
        .defined()
        .required(lingui.i18n.t('validations.required')),
      duration: yup.number().defined().integer().oneOf([30, 60]),
      visibility: yup
        .mixed<EntityVisibility>()
        .defined()
        .oneOf([EntityVisibility.PUBLIC, EntityVisibility.PRIVATE]),
      // For typings. Can be used to add validations
      startTime: yup.mixed<Dayjs>().defined(),
      thumbnail: yup
        .mixed<NonNullable<CreateMeetupRoomFormValues['thumbnail']>>()
        .defined()
        .nullable()
    });

    return yupResolver(schema);
  }, [lingui.i18n]);

  const formContext = useForm({
    // Initialize form context
    defaultValues,
    resolver: resolver,
    mode: 'all'
  });

  const router = useRouter();
  const { mutate: createMeetup, isPending: isCreating } = useCreateMeetup();
  const { data: userProfile } = useGetCurrentUserProfile();
  const { mutateAsync: uploadCdnImage, isPending: isUploading } =
    useCreateAndUploadCdnImage();

  const handleSubmit = useStableCallback(
    async ({
      title,
      startTime,
      agenda,
      visibility,
      duration,
      thumbnail
    }: CreateMeetupRoomFormValues) => {
      let thumbnailInput: Pick<
        CreateMeetupMutationVariables,
        'thumbnailHeight' | 'thumbnailWidth' | 'thumbnailUrl'
      > = {};
      if (thumbnail) {
        const partitionId = `meetups-${dayjs.tz().format('YYYY-MM')}`;
        try {
          const response = await uploadCdnImage({
            partitionId,
            filename: thumbnail.file.name,
            file: thumbnail.file
          });
          thumbnailInput.thumbnailHeight = thumbnail.height;
          thumbnailInput.thumbnailWidth = thumbnail.width;
          thumbnailInput.thumbnailUrl = response?.cdnUrl;
        } catch (e) {
          console.error(e);
          snackbarStore.set.create(
            'error',
            lingui.i18n.t({
              id: 'meetups.create.thumbnail.cdn-create-error',
              message: 'Could not upload image. Please try again'
            })
          );
          return;
        }
      }

      createMeetup(
        {
          title,
          description: agenda,
          startTime: startTime.toISOString(),
          duration,
          visibility: visibility as CreateMeetupVisibility,
          authorPublicProfileId: userProfile?.publicProfileId ?? '',
          ...thumbnailInput
        },
        {
          onSuccess: (data) => {
            if (data?.slugId) {
              router.push(`/meetups/${data.slugId}`);
            }
          },
          onError: (e) => {
            console.log('Error', e);
            snackbarStore.set.create(
              'error',
              lingui.i18n.t('error.something-went-wrong')
            );
          }
        }
      );
    }
  );

  const onBeforeUnload = useStableCallback(() => {
    if (formContext.formState.isDirty) {
      return confirm(
        lingui.i18n.t({
          id: 'meetups.create.unsaved-changes',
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
    <PageLayout
      PageTitleProps={{
        title: lingui.i18n.t({
          id: 'meetups.create.title',
          message: 'Schedule Meetup'
        })
      }}
      PageBreadcrumbsProps={{
        breadcrumbs: [
          {
            href: '/meetups',
            label: (
              <Trans id={'meetups.create.breadcrumb.meetups'}>Meetups</Trans>
            )
          }
        ]
      }}
    >
      <Card>
        <CardContent
          sx={{
            p: (theme) => ({
              xs: theme.spacing(2),
              md: theme.spacing(4, 6)
            })
          }}
        >
          <Box>
            <FormContainer formContext={formContext} onSuccess={handleSubmit}>
              <Box
                gap={3}
                display={'flex'}
                flexDirection={'column'}
                margin={'auto'}
              >
                <TextFieldElement
                  name={'title'}
                  placeholder={lingui.i18n.t({
                    id: 'meetups.create.title.placeholder',
                    message: 'Your meetup title'
                  })}
                  label={lingui.i18n.t({
                    id: 'meetups.create.title.label',
                    message: 'Title'
                  })}
                  helperText={lingui.i18n.t({
                    id: 'meetups.create.title.helperText',
                    message:
                      'A good title immediately gives people a clear idea of what the meetup is about'
                  })}
                  InputLabelProps={{ shrink: true }}
                />
                <VisibilityToggleElement />
                <Grid container spacing={3}>
                  <Grid item xs={12} sm={6}>
                    <LocalizationProvider dateAdapter={AdapterDayjs}>
                      <DateTimePickerElement
                        name={'startTime'}
                        label={
                          <>
                            {lingui.i18n.t({
                              id: `meetups.create.date.label`,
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
                  <Grid item xs={12} sm={6}>
                    <SelectElement
                      name={'duration'}
                      fullWidth
                      label={lingui.i18n.t({
                        id: `meetups.create.duration.label`,
                        message: 'Duration'
                      })}
                      options={[
                        {
                          id: 30,
                          label: (
                            <Trans
                              id={'meetups.create.duration.thirty-minutes'}
                            >
                              30 Minutes
                            </Trans>
                          )
                        },
                        {
                          id: 60,
                          label: (
                            <Trans id={'meetups.create.duration.sixty-minutes'}>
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
                    id: 'meetups.create.agenda.label',
                    message: 'Agenda'
                  })}
                  helperText={
                    <>
                      <Trans id="meetups.create.agenda.helperText.content">
                        Research shows that having an agenda can make the
                        meeting more efficient and participants will get the
                        most of it.
                      </Trans>{' '}
                      <Link
                        target={'_blank'}
                        href={'https://brendon.com/blog/reclaim-your-agenda/'}
                      >
                        <Trans id="meetups.create.agenda.helperText.link">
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
                <Box>
                  <ImageAddElement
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
                <LoadingButton
                  type="submit"
                  variant="contained"
                  color="primary"
                  loading={isUploading || isCreating}
                  sx={{ alignSelf: 'center', minWidth: 240 }}
                >
                  <Trans id={'meetups.create.schedule.label'}>
                    Schedule Meetup
                  </Trans>
                </LoadingButton>
              </Box>
            </FormContainer>
          </Box>
        </CardContent>
      </Card>
    </PageLayout>
  );
};

export default CreateMeetupRoom;
