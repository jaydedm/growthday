import { createStore } from 'zustand-x';
import { EditChecklistDialogOption } from '@/app/[lang]/(shell)/checklists/types';

type ChecklistEditDialogStore = {
  isOpen: boolean;
  option: EditChecklistDialogOption;
};

/**
 * A local state store for checklist edit dialog.
 */
export const checklistEditDialogStore = createStore('checklistEditDialog')<ChecklistEditDialogStore>({
  isOpen: false,
  option: EditChecklistDialogOption.SINGLE_INSTANCE
}).extendActions((set, get) => ({
  /** Reset to default state. */
  reset: () => {
    set.isOpen(false);
    set.option(EditChecklistDialogOption.SINGLE_INSTANCE)
  },
}));
