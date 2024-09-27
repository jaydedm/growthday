'use client';

import { IconButtonProps } from '@mui/material';
import { useDeleteJournal } from '../api/delete';
import { DeleteJournalDialog } from './delete-journal-dialog';
import { Trans } from '@lingui/macro';
import { MoreHorizOutlined } from '@mui/icons-material';
import IconButton from '@mui/material/IconButton';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import {
  bindDialog,
  bindMenu,
  bindTrigger,
  usePopupState
} from 'material-ui-popup-state/hooks';
import { MouseEvent } from 'react';

export type JournalActionsProps = IconButtonProps & {
  journalId: string;
  onUpdate?: () => void;
};

export function JournalActions({
  journalId,
  onUpdate,
  ...props
}: JournalActionsProps) {
  const { mutateAsync: deleteJournal } = useDeleteJournal();
  const popupState = usePopupState({
    variant: 'popover'
  });
  const dialogState = usePopupState({
    variant: 'dialog'
  });

  const onDelete = async () => {
    dialogState.close();
    await deleteJournal({ id: journalId });
  };

  const handleUpdateClick = () => {
    onUpdate?.();
    popupState.close();
  };

  const handleDeleteClick = (event: MouseEvent<HTMLButtonElement>) => {
    dialogState.open(event);
    popupState.close();
  };

  return (
    <>
      <DeleteJournalDialog onDelete={onDelete} {...bindDialog(dialogState)} />
      <IconButton size="small" {...bindTrigger(popupState)} {...props}>
        <MoreHorizOutlined fontSize="small" />
      </IconButton>
      <Menu {...bindMenu(popupState)}>
        <MenuItem onClick={handleUpdateClick}>
          <Trans id="journal.action.edit">Edit</Trans>
        </MenuItem>
        <MenuItem
          component="button"
          {...bindTrigger(dialogState)}
          onClick={handleDeleteClick}
        >
          <Trans id="journal.action.delete">Delete</Trans>
        </MenuItem>
      </Menu>
    </>
  );
}
