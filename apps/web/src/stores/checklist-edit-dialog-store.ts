import { createStore } from 'zustand-x';
import { ChecklistDialogOption } from '@/app/[lang]/(shell)/checklists/types';

type ChecklistEditDialogStore = {
  isOpen: boolean;
  option: ChecklistDialogOption;
};

/**
 * A local state store for the ChecklistEditDialog component.
 */
export const checklistEditDialogStore = createStore('checklistEditDialog')<ChecklistEditDialogStore>({
  isOpen: false,
  option: ChecklistDialogOption.SINGLE_INSTANCE
}).extendActions((set, get) => ({
  /** Reset to default state. */
  reset: () => {
    set.isOpen(false);
    set.option(ChecklistDialogOption.SINGLE_INSTANCE)
  },
}));
