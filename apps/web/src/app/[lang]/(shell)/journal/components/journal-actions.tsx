'use client';

import { Entitlement } from '@/entitlements/enums';
import { useUpsellOffering } from '@/entitlements/hooks/use-upsell-offering';
import { journalStore } from '@/stores/journal-store';
import { Trans } from '@lingui/macro';
import { MoreVertOutlined } from '@mui/icons-material';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import { Box, IconButtonProps } from '@mui/material';
import IconButton from '@mui/material/IconButton';
import Link from '@mui/material/Link';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import {
  bindDialog,
  bindMenu,
  bindTrigger,
  usePopupState
} from 'material-ui-popup-state/hooks';
import { MouseEvent } from 'react';
import { DeleteDialog } from '../../components/delete-dialog';
import { useDeleteJournal } from '../api/delete';

export type JournalActionsProps = IconButtonProps & {
  journalId: string;
  onUpdate?: () => void;
  hideDraft?: boolean;
  requiredEntitlements?: Entitlement[]
};

export function JournalActions({
  journalId,
  onUpdate,
  hideDraft,
  sx,
  requiredEntitlements = [
    Entitlement.MASTERY,
    Entitlement.PRO,
    Entitlement.STARTER
  ],
  ...props
}: JournalActionsProps) {
  const { isEntitled, showUpsell } = useUpsellOffering({ requiredEntitlements });
  const draftResponses = journalStore.useTracked.update()[journalId];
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
      {isEntitled && (
        <>
          <DeleteDialog
            onDelete={onDelete}
            {...bindDialog(dialogState)}
            dialogTitle={
              <Trans id="journal.delete.dialogTitle">
                Delete journal entry?
              </Trans>
            }
            dialogContent={
              <Trans id="journal.delete.dialogContent">
                Are you sure you want to delete this journal entry? This action
                can&apos;t be undone.
              </Trans>
            }
            confirmText={
              <Trans id="journal.delete.dialogConfirmText">
                Yes, delete entry
              </Trans>
            }
            cancelText={
              <Trans id="journal.delete.dialogCancelText">Cancel</Trans>
            }
          />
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
      )}
      <Box
        gap={1}
        display="flex"
        alignItems="center"
        justifyContent="space-between"
        sx={[
          {
            position: 'absolute',
            top: 8,
            right: 8,
            zIndex: 1
          },
          ...(Array.isArray(sx) ? sx : [sx])
        ]}
      >
        {!hideDraft && draftResponses && (
          <Link
            color="text.secondary"
            fontSize="small"
            onClick={() => {
              if (isEntitled) {
                handleUpdateClick();
              } else {
                showUpsell();
              }
            }}
          >
            <EditOutlinedIcon
              color="inherit"
              sx={{
                verticalAlign: 'text-bottom',
                fontSize: 16,
                mr: 0.25
              }}
            />
            <Trans id="journal.action.draft">Draft</Trans>
          </Link>
        )}
        <IconButton
          size="small"
          {...bindTrigger(popupState)}
          {...props}
          onClick={(event) => {
            if (isEntitled) {
              popupState.open(event);
            } else {
              showUpsell();
            }
          }}
        >
          <MoreVertOutlined fontSize="small" />
        </IconButton>
      </Box>
    </>
  );
}
