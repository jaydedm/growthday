'use client';
import dayjs from 'dayjs';
import timezone from 'dayjs/plugin/timezone';
import utc from 'dayjs/plugin/utc';
import { AddToCalendarButton as AddToCalendar } from 'add-to-calendar-button-react';
import { EntityItem } from '@/api/entities/types';
import { MeetupSelectedSet } from '../../../meetups/api/get/query-options';
import { useAuthStore } from '@/stores/auth-store-provider';
import Box from '@mui/material/Box';
dayjs.extend(utc);
dayjs.extend(timezone);

export type AddToCalendarButtonProps = {
  entity?: EntityItem;
  meetup?: MeetupSelectedSet;
};

/**
 * Adds an event to the users preferred calendar application.
 * Note that a start and end time should either both be present, or neither present, in order for the button to render.
 */
export function AddToCalendarButton({
  entity,
  meetup
}: AddToCalendarButtonProps) {
  const authStore = useAuthStore();
  const user = authStore.useTracked.user();

  const localStartDatetime = dayjs.utc((entity || meetup)?.startTime).tz();

  const localEndDatetime = entity
    ? entity.duration
      ? localStartDatetime.add(entity.duration, 'seconds')
      : localStartDatetime.add(1, 'hour')
    : meetup
      ? meetup.duration
        ? localStartDatetime.add(meetup.duration, 'minutes')
        : localStartDatetime.add(1, 'hour')
      : undefined;

  const startDate = localStartDatetime.format('YYYY-MM-DD');
  const startTime = localStartDatetime.format('HH:mm');
  const endTime = localEndDatetime?.format('HH:mm');
  const location = entity
    ? `${process.env.NEXT_PUBLIC_APP_URL}/learn/events/${entity.id}`
    : meetup
      ? `${process.env.NEXT_PUBLIC_APP_URL}/meetups/${meetup?.slugId}`
      : undefined;

  return (
    <Box sx={{ mt: '-3px' }}>
      <AddToCalendar
        identifier="rsvp"
        name={(entity || meetup)?.title}
        location={location}
        timeZone={user?.zoneinfo}
        startDate={startDate}
        startTime={startTime}
        endTime={endTime}
        options={['Apple', 'Google', 'Yahoo', 'iCal']}
        styleLight="
          --btn-background: #0077F7;
          --btn-text: #ffffff;
          --btn-border: none;
          --btn-border-radius: 24px;
          --btn-padding: 12px 24px;
        "
        hideIconButton
        forceOverlay
        {...(entity ? { description: entity.description as string } : {})}
        size="5"
        hideBranding
      />
    </Box>
  );
}
