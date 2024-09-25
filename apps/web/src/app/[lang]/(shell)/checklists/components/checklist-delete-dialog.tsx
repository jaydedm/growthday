'use client';
import { ChangeEvent, useState } from 'react';
import { useLingui } from '@lingui/react';
import { Trans } from '@lingui/macro';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import Radio from '@mui/material/Radio';
import RadioGroup from '@mui/material/RadioGroup';
import FormControlLabel from '@mui/material/FormControlLabel';
import FormControl from '@mui/material/FormControl';
import FormLabel from '@mui/material/FormLabel';
import { ChecklistDialogOption } from '../types';

export type ChecklistDeleteDialogProps = {
  isOpen: boolean;
  onSave: (option: ChecklistDialogOption) => void;
  onClose: () => void;
}

export function ChecklistDeleteDialog({ isOpen, onSave, onClose }: ChecklistDeleteDialogProps) {
  const [option, setOption] = useState<ChecklistDialogOption>(ChecklistDialogOption.SINGLE_INSTANCE);
  const { i18n } = useLingui();

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    setOption(event.target.value as ChecklistDialogOption);
  };

  const handleClose = () => {
    onClose();
  }

  const handleSave = async () => {
    await onSave(option);
  }

  return (
    <Dialog
      open={isOpen}
      onClose={handleClose}
      fullWidth
      maxWidth="sm"
    >
      <DialogTitle>
        <Trans id="checklistDeleteDialog.title">
          Delete Recurring Task
        </Trans>
      </DialogTitle>

      <DialogContent>
        <FormControl>
          <FormLabel id="checklist-delete-dialog-description">
            <Trans id="checklistDeleteDialog.description">
              Select how you would like to delete this
            </Trans>
          </FormLabel>
          <RadioGroup
            aria-labelledby="checklist-delete-dialog-description"
            defaultValue={ChecklistDialogOption.SINGLE_INSTANCE}
            name="checklist-delete-dialog-options"
            value={option}
            onChange={handleChange}
          >
            <FormControlLabel
              value={ChecklistDialogOption.SINGLE_INSTANCE}
              control={<Radio />}
              label={
                i18n.t({
                  id: "checklistDeleteDialog.options.single",
                  message: "This instance"
                })
              }
            />
            <FormControlLabel
              value={ChecklistDialogOption.CURRENT_AND_FUTURE_INSTANCES}
              control={<Radio />}
              label={
                i18n.t({
                  id: "checklistDeleteDialog.options.currentAndFuture",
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