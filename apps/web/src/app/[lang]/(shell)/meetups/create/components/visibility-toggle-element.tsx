'use client'
import { useLingui } from '@lingui/react';
import { ToggleButtonGroupElement, useWatch } from 'react-hook-form-mui';
import { EntityVisibility } from '@/__generated__/API';
import { Stack, Typography } from '@mui/material';
import ShieldIcon from '@mui/icons-material/Shield';
import { Trans } from '@lingui/macro';
import LanguageIcon from '@mui/icons-material/Language';
import React from 'react';
import { CreateEditMeetupRoomFormValues } from '../../components/create-edit-meetup-form';

export function VisibilityToggleElement() {
  const lingui = useLingui();
  const value = useWatch<CreateEditMeetupRoomFormValues>({
    name: 'visibility'
  }) as string;

  return (
    <ToggleButtonGroupElement
      enforceAtLeastOneSelected
      exclusive
      name={'visibility'}
      helperText={
        value === EntityVisibility.PUBLIC
          ? lingui.i18n.t({
              id: 'meetups.create.visibility.helperText.public',
              message: 'Public Meetups are visible and accessible to anyone'
            })
          : value === EntityVisibility.PRIVATE
            ? lingui.i18n.t({
                id: 'meetups.create.visibility.helperText.private',
                message:
                  'Private Meetups can only be seen and accessed with an invitation link.'
              })
            : ''
      }
      options={[
        {
          id: EntityVisibility.PRIVATE,
          label: (
            <Stack
              direction={'row'}
              spacing={1.5}
              width={'100%'}
              justifyContent={'center'}
            >
              <ShieldIcon />
              <span>
                <Trans id={'meetups.create.visibility.private'}>Private</Trans>
              </span>
            </Stack>
          )
        },
        {
          id: EntityVisibility.PUBLIC,
          label: (
            <Stack
              direction={'row'}
              spacing={1.5}
              width={'100%'}
              justifyContent={'center'}
            >
              <LanguageIcon />
              <span>
                <Trans id={'meetups.create.visibility.public'}>Public</Trans>
              </span>
            </Stack>
          )
        }
      ]}
      formLabelProps={{
        sx: {
          mb: 0
        }
      }}
      label={
        (
          <Typography variant={'caption'} sx={{ ml: 2 }}>
            {lingui.i18n.t({
              id: `meetups.create.visibility.label`,
              message: 'Visibility'
            })}
          </Typography>
        ) as unknown as string
      }
      fullWidth
    />
  );
}
