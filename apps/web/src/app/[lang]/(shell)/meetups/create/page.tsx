'use client';
import React, { useMemo } from 'react';
import { Typography, Box, Stack } from '@mui/material';
import { useCreateMeetup } from '../api/create';
import { useLingui } from '@lingui/react';
import useStableCallback from '@/hooks/use-stable-callback';
import { snackbarStore } from '@/stores/snackbar-store';
import LoadingButton from '@mui/lab/LoadingButton';
import { useRouter } from 'next/navigation';
import { PageLayout } from '@/components/layouts/page-layout';
import { Trans } from '@lingui/macro';
import { CreateMeetupVisibility, EntityVisibility } from '@/__generated__/API';
import * as yup from 'yup';
import { yupResolver } from '@hookform/resolvers/yup';
import {
  FormContainer,
  TextareaAutosizeElement,
  TextFieldElement,
  RadioButtonGroup,
  useForm,
  Controller
} from 'react-hook-form-mui';
import dayjs, { Dayjs } from 'dayjs';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { DateTimePicker } from '@mui/x-date-pickers/DateTimePicker';
import { useGetCurrentUserProfile } from '../../profile/api/user-profile/read/client';
import { authStore } from '@/stores/auth-store';

type CreateMeetupRoomFormValues = {
  title: string;
  agenda: string;
  duration: number;
  visibility: Omit<EntityVisibility, 'UNLISTED'>;
  startTime: Dayjs;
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
    startTime: dayjs.tz()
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
      startTime: yup.mixed<Dayjs>().defined()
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
  const { mutate: createRoom, isPending } = useCreateMeetup();
  const { data: userProfile } = useGetCurrentUserProfile();
  const userId = authStore.useTracked.userId();

  const handleSubmit = useStableCallback(
    /**
     * Handle form submission
     */
    ({
      title,
      startTime,
      agenda,
      visibility,
      duration
    }: CreateMeetupRoomFormValues) => {
      createRoom(
        {
          title,
          description: agenda,
          startTime: startTime.toISOString(),
          duration,
          visibility: visibility as CreateMeetupVisibility,
          authorPublicProfileId: userProfile?.publicProfileId ?? ''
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

  const { control } = formContext;

  return (
    <PageLayout>
      <Typography variant="h5" component="h1">
        <Trans id="meetups.create.title">Schedule a Meetup</Trans>
      </Typography>
      <Box>
        <FormContainer formContext={formContext} onSuccess={handleSubmit}>
          <Stack spacing={3} direction={'column'} maxWidth={'md'} my={3}>
            <TextFieldElement
              name={'title'}
              placeholder={lingui.i18n.t({
                id: 'meetups.create.title-placeholder',
                message: 'Name your Meetup'
              })}
              label={lingui.i18n.t({
                id: 'meetups.create.title-label',
                message: 'Title'
              })}
            />
            <TextareaAutosizeElement
              name={'agenda'}
              placeholder={lingui.i18n.t({
                id: 'meetups.create.agenda-placeholder',
                message: 'Agenda'
              })}
              label={lingui.i18n.t({
                id: 'meetups.create.agenda-label',
                message: 'Agenda'
              })}
            />
            <RadioButtonGroup
              name="duration"
              type="number"
              label={lingui.i18n.t({
                id: 'meetups.create.duration-label',
                message: 'Duration'
              })}
              options={[
                {
                  id: 30,
                  label: lingui.i18n.t({
                    id: `meetups.create.duration.thirty-minutes`,
                    message: '30 minutes'
                  })
                },
                {
                  id: 60,
                  label: lingui.i18n.t({
                    id: `meetups.create.duration.thirty-minutes`,
                    message: '60 minutes'
                  })
                }
              ]}
            />
            <RadioButtonGroup
              name="visibility"
              label={lingui.i18n.t({
                id: 'meetups.create.visibility-label',
                message: 'Visibility'
              })}
              options={[
                {
                  id: EntityVisibility.PUBLIC,
                  label: lingui.i18n.t({
                    id: `meetups.create.visibility.public`,
                    message: 'Public'
                  })
                },
                {
                  id: EntityVisibility.PRIVATE,
                  label: lingui.i18n.t({
                    id: `meetups.create.visibility.private`,
                    message: 'Private'
                  })
                }
              ]}
            />
            <LocalizationProvider dateAdapter={AdapterDayjs}>
              <Controller
                control={control}
                name="startTime"
                render={(field) => (
                  <DateTimePicker
                    label={lingui.i18n.t({
                      id: 'meetups.create.start-time-label',
                      message: 'Start Time'
                    })}
                    disablePast
                    {...field}
                  />
                )}
              ></Controller>
            </LocalizationProvider>
            <LoadingButton
              type="submit"
              variant="contained"
              color="primary"
              loading={isPending}
              sx={{ mt: 2 }}
            >
              Create Room
            </LoadingButton>
          </Stack>
        </FormContainer>
      </Box>
    </PageLayout>
  );
};

export default CreateMeetupRoom;
