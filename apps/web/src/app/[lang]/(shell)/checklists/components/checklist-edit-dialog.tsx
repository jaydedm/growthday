'use client';
import { ChangeEvent } from 'react';
import { useLingui } from '@lingui/react';
import { Trans } from '@lingui/macro';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogContentText from '@mui/material/DialogContentText';
import DialogTitle from '@mui/material/DialogTitle';
import Radio from '@mui/material/Radio';
import RadioGroup from '@mui/material/RadioGroup';
import FormControlLabel from '@mui/material/FormControlLabel';
import FormControl from '@mui/material/FormControl';
import FormLabel from '@mui/material/FormLabel';
import { checklistEditDialogStore } from '@/stores/checklist-edit-dialog-store';
import { EditChecklistDialogOption } from '../types';

export type ChecklistEditDialogProps = {
  onSave: (option: EditChecklistDialogOption) => void;
}

export function ChecklistEditDialog({ onSave }: ChecklistEditDialogProps) {
  const open = checklistEditDialogStore.use.isOpen();
  const option = checklistEditDialogStore.use.option();
  const { i18n } = useLingui();

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    checklistEditDialogStore.set.option(event.target.value as EditChecklistDialogOption);
  };

  const handleClose = () => {
    checklistEditDialogStore.set.reset();
  }

  const handleSave = async () => {
    await onSave(option);
    checklistEditDialogStore.set.reset();
  }

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      fullWidth
      maxWidth="sm"
    >
      <DialogTitle>
        <Trans id="checklistEditDialog.title">
          Save Recurring Task
        </Trans>
      </DialogTitle>

      <DialogContent>
        <FormControl>
          <FormLabel id="checklist-edit-dialog-description">
            <Trans id="checklistEditDialog.description">
              Select how you would like to save this
            </Trans>
          </FormLabel>
          <RadioGroup
            aria-labelledby="checklist-edit-dialog-description"
            defaultValue={EditChecklistDialogOption.SINGLE_INSTANCE}
            name="checklist-edit-dialog-options"
            value={option}
            onChange={handleChange}
          >
            <FormControlLabel
              value={EditChecklistDialogOption.SINGLE_INSTANCE}
              control={<Radio />}
              label={
                i18n.t({
                  id: "checklistEditDialog.options.single",
                  message: "This instance"
                })
              }
            />
            <FormControlLabel
              value={EditChecklistDialogOption.CURRENT_AND_FUTURE_INSTANCES}
              control={<Radio />}
              label={
                i18n.t({
                  id: "checklistEditDialog.options.currentAndFuture",
                  message: "This and all future days"
                })
              }
            />
          </RadioGroup>
        </FormControl>

      </DialogContent>

      <DialogActions>
        <Button
          variant="text"
          sx={{
            color: 'text.secondary'
          }}
          onClick={handleClose}
        >
          <Trans id="common.cancel">Cancel</Trans>
        </Button>
        <Button
          variant="text"
          onClick={handleSave}
        >
          <Trans id="common.save">Save</Trans>
        </Button>
      </DialogActions>
    </Dialog>
  )
}