import { createStore } from 'zustand-x';
import { ChecklistDialogOption } from '@/app/[lang]/(shell)/checklists/types';

type ChecklistDeleteDialogStore = {
  isOpen: boolean;
  option: ChecklistDialogOption;
};

/**
 * A local state store for the ChecklistDeleteDialog component.
 */
export const checklistDeleteDialogStore = createStore('checklistDeleteDialog')<ChecklistDeleteDialogStore>({
  isOpen: false,
  option: ChecklistDialogOption.SINGLE_INSTANCE
}).extendActions((set, get) => ({
  /** Reset to default state. */
  reset: () => {
    set.isOpen(false);
    set.option(ChecklistDialogOption.SINGLE_INSTANCE)
  },
}));
