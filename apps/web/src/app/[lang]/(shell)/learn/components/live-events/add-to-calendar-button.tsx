'use client';
import dayjs from 'dayjs';
import timezone from 'dayjs/plugin/timezone';
import utc from 'dayjs/plugin/utc';
import { AddToCalendarButton as AddToCalendar } from 'add-to-calendar-button-react';
import { EntityItem } from '@/api/entities/types';
import { authStore } from '@/stores/auth-store';
dayjs.extend(utc);
dayjs.extend(timezone);

export type AddToCalendarButtonProps = {
  entity: EntityItem;
}

/**
 * Adds an event to the users preferred calendar application.
 * Note that a start and end time should either both be present, or neither present, in order for the button to render.
 */
export function AddToCalendarButton({ entity }: AddToCalendarButtonProps) {
  const user = authStore.useTracked.user();
  const localStartDatetime = dayjs.utc(entity.startTime).tz();
  const localEndDatetime = entity.duration
    ? localStartDatetime.add(entity.duration, 'seconds')
    : localStartDatetime.add(1, 'hour')

  const startTime = localStartDatetime.format('HH:mm');
  const endTime = localEndDatetime.format('HH:mm');

  return (
    <AddToCalendar
      identifier='rsvp'
      name={entity.title}
      description={entity.description || ''}
      location={`${process.env.NEXT_PUBLIC_APP_URL}/learn/events/${entity.id}`}
      startDate={dayjs.tz(entity.startTime, user?.zoneinfo).format('YYYY-MM-DD')}
      timeZone={user?.zoneinfo}
      startTime={startTime}
      endTime={endTime}
      options={['Apple', 'Google', 'Yahoo', 'iCal']}
      styleLight="--btn-background: #0077F7; --btn-text: #fff; --btn-border-radius: 24px; --btn-border: none;"
      hideIconButton
      forceOverlay
    />
  )
}
