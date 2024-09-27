import { createStore } from 'zustand-x';
import dayjs, { Dayjs } from 'dayjs';
import timezone from 'dayjs/plugin/timezone';
import utc from 'dayjs/plugin/utc';
dayjs.extend(utc);
dayjs.extend(timezone);

type CalendarStore = {
  selectedDate: Dayjs;
  startDate: Dayjs;
  taskTitles: string[];
};

/**
 * A local state store for calendar dates, used by checklist calendar.
 */
export const calendarStore = createStore('calendar')<CalendarStore>({
  selectedDate: dayjs.tz().startOf('day'),
  startDate: dayjs.tz().startOf('week'),
  taskTitles: []
}).extendActions((set, get) => ({
  resetState: () => {
    set.selectedDate(dayjs.tz().startOf('day'));
    set.startDate(dayjs.tz().startOf('week'));
    set.taskTitles([]);
  },
  previousPage: () => {
    set.startDate(get.startDate().subtract(1, 'week'));
  },
  nextPage: () => {
    set.startDate(get.startDate().add(1, 'week'));
  }
}));
