import { StateCreator, create } from 'zustand';
import { devtools } from 'zustand/middleware';
import dayjs, { Dayjs } from 'dayjs';

export type CalendarStore = {
  selectedDate: Dayjs;
  startDate: Dayjs;
  slots: number;
  setSelectedDate: (date: Dayjs) => void;
  setStartDate: (date: Dayjs) => void;
  setSlots: (n: number) => void;
  previousPage: () => void;
  nextPage: () => void;
};

const storeInitializer: StateCreator<CalendarStore> = (set) => ({
  selectedDate: dayjs().startOf('day'),
  startDate: dayjs().startOf('week'),
  slots: 0,
  setSelectedDate: (date) => set({ selectedDate: date }),
  setStartDate: (date) => set({ startDate: date }),
  setSlots: (n) => set({ slots: n }),
  previousPage: () =>
    set((state) => ({
      startDate: state.startDate.subtract(state.slots, 'day')
    })),
  nextPage: () =>
    set((state) => ({
      startDate: state.startDate.add(state.slots, 'day')
    }))
});

export const useCalendarStore = create<CalendarStore>()(
  devtools(storeInitializer, { name: 'calendar-store' })
);
