import { createStore } from 'zustand-x';
import dayjs, { Dayjs } from 'dayjs';
import timezone from 'dayjs/plugin/timezone';
import utc from 'dayjs/plugin/utc';
import { CHECKLIST_ITEM_MIN } from '@/app/[lang]/(shell)/checklists/constants';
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
  /** Returns if a checklist item on a checklist being edited. */
  isEditing: boolean;
  /** The minimum number of placeholder checklist items to display on a checklist. */
  minPlaceholderCount: number;
};

/**
 * A local state store for checklists.
 */
export const checklistStore = createStore('checklist')<ChecklistStore>({
  today: dayjs.tz().startOf('day'),
  selectedDate: dayjs.tz().startOf('day').format('YYYY-MM-DD'),
  startDate: dayjs.tz().startOf('week').format('YYYY-MM-DD'),
  taskTitles: [],
  isEditing: false,
  minPlaceholderCount: CHECKLIST_ITEM_MIN
}).extendActions((set, get) => ({
  resetState: () => {
    set.today(dayjs.tz().startOf('day'));
    set.selectedDate(dayjs.tz().startOf('day').format('YYYY-MM-DD'));
    set.startDate(dayjs.tz().startOf('week').format('YYYY-MM-DD'));
    set.taskTitles([]);
    set.isEditing(false);
    set.minPlaceholderCount(CHECKLIST_ITEM_MIN);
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
