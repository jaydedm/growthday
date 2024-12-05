import { createStore } from 'zustand-x';

type DashboardDevToolStore = {
  date: string;
};

/**
 * A state store for making the dashboard developer tool url date parameter to be available on other pages.
 */
export const dashboardDevToolStore = createStore('dashboardDevTool')<DashboardDevToolStore>({
  date: ''
});
