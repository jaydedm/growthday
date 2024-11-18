'use client';
import dayjs from 'dayjs';
import { AddToCalendarButton as AddToCalendar } from 'add-to-calendar-button-react';
import { EntityItem } from '@/api/entities/types';
import { authStore } from '@/stores/auth-store';

export type AddToCalendarButtonProps = {
  entity: EntityItem;
}

export function AddToCalendarButton({ entity }: AddToCalendarButtonProps) {
  const user = authStore.useTracked.user();
  
  return (
    <AddToCalendar
      identifier='rsvp'
      name={entity.title}
      description={entity.description || ''}
      location={`${process.env.NEXT_PUBLIC_APP_URL}/learn/events/${entity.id}`}
      startDate={dayjs.tz(entity.startTime).format('YYYY-MM-DD')}
      startTime={dayjs.tz(entity.startTime).format('HH:mm')}
      timeZone={user?.zoneinfo}
      endTime={dayjs.tz(entity.startTime).add(entity.duration || 60 * 60, 'seconds').format('HH:mm')}
      options={['Apple', 'Google', 'Yahoo', 'iCal']}
      styleLight="--btn-background: #0077F7; --btn-text: #fff; --btn-border-radius: 24px; --btn-border: none;"
      hideIconButton
      forceOverlay
    />
  )
}
