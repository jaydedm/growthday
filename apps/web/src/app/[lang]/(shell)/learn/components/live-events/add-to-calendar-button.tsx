'use client';
import dayjs from 'dayjs';
import { AddToCalendarButton as AddToCalendar } from 'add-to-calendar-button-react';
import { EntityItem } from '@/api/entities/types';
import Box from '@mui/material/Box';

export type AddToCalendarButtonProps = {
  entity: EntityItem;
}

export function AddToCalendarButton({ entity }: AddToCalendarButtonProps) {
  return (
    <AddToCalendar
      identifier='rsvp'
      name={entity.title}
      startDate={dayjs.tz(entity.startTime).format('YYYY-MM-DD')}
      options={['Apple', 'Google', 'Yahoo', 'iCal']}
      styleLight="--btn-background: #0077F7; --btn-text: #fff; --btn-border-radius: 24px; --btn-border: none;"
      hideIconButton
      forceOverlay
    />
  )
}
