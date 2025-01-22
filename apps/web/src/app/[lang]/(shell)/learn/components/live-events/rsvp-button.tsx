'use client';

import { useState, useCallback, MouseEvent, ReactNode } from 'react';
import { useLingui } from '@lingui/react';
import { Trans } from '@lingui/macro';
import dayjs from 'dayjs';
import { SxProps, Theme } from '@mui/material/styles';
import Box from '@mui/material/Box';
import Button, { ButtonProps } from '@mui/material/Button';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import {
  bindTrigger,
  bindMenu,
  usePopupState
} from 'material-ui-popup-state/hooks';
import { EntityItem } from '@/api/entities/types';
import {
  EntityLiveState,
  EventRsvpParentType,
  EntityType
} from '@/__generated__/API';
import { CreateRSVPInput, useCreateRsvp } from '@/api/events/rsvp/create';
import { DeleteRSVPInput, useDeleteRsvp } from '@/api/events/rsvp/delete';
import { useGetEventRsvp } from '@/api/events/rsvp/read-client';
import { snackbarStore } from '@/stores/snackbar-store';
import { RSVPDialog } from './rsvp-dialog';
import { useUpsellOffering } from '@/entitlements/hooks/use-upsell-offering';
import { useUpdatedValue } from '@/hooks/use-updated-value';

type RSVPButtonProps = {
  entity: EntityItem;
  rsvpLabel?: ReactNode;
  cancelLabel?: ReactNode;
  sx?: SxProps<Theme>;
  variant?: ButtonProps['variant'];
  startIcon?: ButtonProps['startIcon'];
};

export function RSVPButton({
  entity,
  sx,
  rsvpLabel,
  cancelLabel,
  variant = 'contained'
}: RSVPButtonProps) {
  const [rsvpDialogOpen, setRSVPDialogOpen] = useState<boolean>(false);
  const popupState = usePopupState({ variant: 'popover' });
  const { data: eventRSVP } = useGetEventRsvp(entity.id);
  const { mutateAsync: createRSVP } = useCreateRsvp();
  const { mutateAsync: deleteRSVP } = useDeleteRsvp();
  const { i18n } = useLingui();

  const { isUltraOrCHPCUser, isEntitled, showUpsell } = useUpsellOffering({
    requiredEntitlements: entity.requiredEntitlements as
      | string[]
      | null
      | undefined,
    entityId: entity.id,
    entityType: entity.entityType as EntityType
  });

  const entitlementsRef = useUpdatedValue({ isUltraOrCHPCUser, isEntitled });

  const handleClickRSVP = async (event: MouseEvent<HTMLButtonElement>) => {
    analytics.track('RSVP', {
      event_name: entity.id,
      event_topic: 'unknown', // TODO: Determine mapping from entity
      event_type:
        entity.liveState === EntityLiveState.LIVE ? 'live' : 'virtual',
      event_start_date: dayjs.utc(entity.startTime).tz().format('YYYYMMDD')
    });
    if (eventRSVP) {
      // RSVP exists
      // trigger popover showing cancel option
      bindTrigger(popupState).onClick(event);
    } else {
      // RSVP does not exist
      // Create RSVP and display snackbar on error
      try {
        // if the user has the correct entitlements
        if (entitlementsRef.current.isEntitled) {
          const createInput: CreateRSVPInput = {
            parentId: entity.id,
            parentType: EventRsvpParentType.EVENT,
            eventStartTime: entity.startTime ?? ''
          };
          await createRSVP(createInput);
          // open dialog
          setRSVPDialogOpen(true);
          analytics.track('Element Visible', {
            element_id: `rsvp-dialog`,
            parent_id: 'Events',
            type: 'MODAL'
          });
        } else {
          // if the user does not have the correct entitlements, show upsell
          showUpsell();
        }
      } catch (e) {
        console.error(e);
        snackbarStore.set.create(
          'error',
          i18n.t({
            id: 'learn.event.rsvp.errors.create',
            message: 'Error sending RSVP. Please try again later!'
          })
        );
      }
    }
  };

  const handleClickCancelRSVP = async () => {
    popupState.close();
    analytics.track('Remove_RSVP', {
      event_name: entity.id,
      event_topic: 'unknown', // TODO: Determine mapping from entity
      event_type:
        entity.liveState === EntityLiveState.LIVE ? 'live' : 'virtual',
      event_start_date: dayjs.utc(entity.startTime).tz().format('YYYYMMDD')
    });
    const deleteInput: DeleteRSVPInput = {
      parentId: entity.id
    };
    try {
      await deleteRSVP(deleteInput);
    } catch (e) {
      snackbarStore.set.create(
        'error',
        i18n.t({
          id: 'learn.event.rsvp.errors.delete',
          message: 'Error canceling RSVP. Please try again later!'
        })
      );
    }
  };

  const handleDialogClose = useCallback(() => {
    setRSVPDialogOpen(false);
  }, [setRSVPDialogOpen]);

  return (
    <>
      <Button
        variant={variant}
        id="event-rsvp-button"
        onClick={handleClickRSVP}
        startIcon={
          eventRSVP ? (
            <Box
              sx={{
                position: 'relative',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: 14,
                height: 14,
                backgroundColor: 'white',
                borderRadius: '50%'
              }}
            >
              <CheckCircleIcon
                sx={{
                  position: 'absolute',
                  color: 'green',
                  fontSize: 18
                }}
              />
            </Box>
          ) : null
        }
        sx={sx}
      >
        {!eventRSVP ? (
          <>{rsvpLabel ? rsvpLabel : <Trans id="common.rsvp">RSVP</Trans>}</>
        ) : (
          <>
            {cancelLabel ? (
              cancelLabel
            ) : (
              <Trans id="learn.event.rsvp.attending">You are going</Trans>
            )}
          </>
        )}
      </Button>
      <Menu {...bindMenu(popupState)}>
        <MenuItem onClick={handleClickCancelRSVP}>
          <Trans id="learn.event.rsvp.cancel">Cancel RSVP</Trans>
        </MenuItem>
      </Menu>
      <RSVPDialog
        open={rsvpDialogOpen}
        onClose={handleDialogClose}
        entity={entity}
      />
    </>
  );
}
