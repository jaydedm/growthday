import { createStore } from 'zustand-x';
import dayjs, { Dayjs } from 'dayjs';
import timezone from 'dayjs/plugin/timezone';
import utc from 'dayjs/plugin/utc';
dayjs.extend(utc);
dayjs.extend(timezone);

type ChecklistStore = {
  today: Dayjs;
  /** The date selected on the checklist weekly calendar. */
  selectedDate: string;
  /** The starting day of the week shown on the checklist weekly calendar. */
  startDate: string;
  /** An array of the current checklist item titles, for use in sharing checklists. */
  taskTitles: string[];
  isEditing: boolean;
};

/**
 * A local state store for checklists.
 */
export const checklistStore = createStore('checklist')<ChecklistStore>({
  today: dayjs.tz().startOf('day'),
  selectedDate: dayjs.tz().startOf('day').format('YYYY-MM-DD'),
  startDate: dayjs.tz().startOf('week').format('YYYY-MM-DD'),
  taskTitles: [],
  isEditing: false
}).extendActions((set, get) => ({
  resetState: () => {
    set.selectedDate(dayjs.tz().startOf('day').format('YYYY-MM-DD'));
    set.startDate(dayjs.tz().startOf('week').format('YYYY-MM-DD'));
    set.taskTitles([]);
  },
  previousPage: () => {
    const startDate = dayjs.tz(get.startDate());
    const updatedStartDate = startDate.subtract(1, 'week').format('YYYY-MM-DD');
    set.startDate(updatedStartDate);
  },
  nextPage: () => {
    const startDate = dayjs.tz(get.startDate());
    const updatedStartDate = startDate.add(1, 'week').format('YYYY-MM-DD');
    set.startDate(updatedStartDate);
  }
}));
