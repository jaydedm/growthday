import { createStore } from 'zustand-x';
import dayjs, { Dayjs } from 'dayjs';
import timezone from 'dayjs/plugin/timezone';
import utc from 'dayjs/plugin/utc';
import { Checklist, ChecklistItem, CombinedChecklistItem } from '@/api/checklists/types';
dayjs.extend(utc);
dayjs.extend(timezone);

type ChecklistStore = {
  today: Dayjs;
  /** The date selected on the checklist weekly calendar. */
  selectedDate: Dayjs;
  /** The starting day of the week shown on the checklist weekly calendar. */
  startDate: Dayjs;
  /** An array of the current checklist item titles, for use in sharing checklists. */
  taskTitles: string[];
  /** 
   * The checklist contains references to each checklist item, completed and deleted status,
   * for the currently selected date on the checklist weekly calendar.
   */
  checklist: Checklist | undefined;
  /** An array of checklist items for a selected date. */
  selectedDateChecklistItems: ChecklistItem[] | undefined;
  /** An array of checklist items recurring daily. */
  dailyRecurringChecklistItems: ChecklistItem[] | undefined;
  /**
   * View model data structure combining the checklist item,
   * with the associated completed status stored in the separate checklist model.
   */
  combinedChecklistItems: CombinedChecklistItem[] | undefined;
};

/**
 * A local state store for checklists.
 */
export const checklistStore = createStore('checklist')<ChecklistStore>({
  today: dayjs.tz().startOf('day'),
  selectedDate: dayjs.tz().startOf('day'),
  startDate: dayjs.tz().startOf('week'),
  taskTitles: [],
  checklist: undefined,
  selectedDateChecklistItems: undefined,
  dailyRecurringChecklistItems: undefined,
  combinedChecklistItems: undefined
}).extendActions((set, get) => ({
  resetState: () => {
    set.selectedDate(dayjs.tz().startOf('day'));
    set.startDate(dayjs.tz().startOf('week'));
    set.taskTitles([]);
    set.checklist(undefined);
    set.selectedDateChecklistItems(undefined);
    set.dailyRecurringChecklistItems(undefined);
  },
  newToday: (date: Dayjs) => {
    const selectedDate = get.selectedDate();
    const selectedDateDiff = date.diff(selectedDate, 'days');
    if (date.isBefore(selectedDate, 'day')) {
      set.selectedDate(selectedDate.subtract(selectedDateDiff, 'days'));
    }
    if (date.isAfter(selectedDate, 'day')) {
      set.selectedDate(selectedDate.add(selectedDateDiff, 'days'));
    }
    set.startDate(date.startOf('week'));
    set.today(date);
  },
  previousPage: () => {
    set.startDate(get.startDate().subtract(1, 'week'));
  },
  nextPage: () => {
    set.startDate(get.startDate().add(1, 'week'));
  }
}));
