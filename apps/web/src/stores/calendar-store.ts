import { createStore } from 'zustand-x';
import dayjs, { Dayjs } from 'dayjs';

type CalendarStore = {
  selectedDate: Dayjs;
  startDate: Dayjs;
};

/**
 * A local state store for calendar dates, used by checklist calendar.
 */
export const calendarStore = createStore('calendar')<CalendarStore>({
  selectedDate: dayjs.tz().startOf('day'),
  startDate: dayjs.tz().startOf('week')
}).extendActions((set, get) => ({
  resetState: () => {
    set.selectedDate(dayjs.tz().startOf('day'));
    set.startDate(dayjs.tz().startOf('week'));
  },
  previousPage: () => {
    set.startDate(get.startDate().subtract(1, 'week'));
  },
  nextPage: () => {
    set.startDate(get.startDate().add(1, 'week'));
  }
}));
