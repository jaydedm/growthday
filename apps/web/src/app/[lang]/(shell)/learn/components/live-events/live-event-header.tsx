'use client';

import dynamic from 'next/dynamic';
import {
  EntityLiveState,
  EventRsvpParentType,
  EntityType
} from '@/__generated__/API';
import { EntityItem } from '@/api/entities/types';
import { useGetEntity } from '@/api/entities/use-get-entity';
import { useOnUpdateEntity } from '@/api/entities/use-on-update-entity';
import { CreateRSVPInput, useCreateRsvp } from '@/api/events/rsvp/create';
import { DeleteRSVPInput, useDeleteRsvp } from '@/api/events/rsvp/delete';
import { useGetEventRsvp } from '@/api/events/rsvp/read-client';
import { PageTitle } from '@/components/page-title';
import { snackbarStore } from '@/stores/snackbar-store';
import { Trans } from '@lingui/macro';
import { useLingui } from '@lingui/react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import dayjs from 'dayjs';
import timezone from 'dayjs/plugin/timezone';
import utc from 'dayjs/plugin/utc';
import { useCallback, useState, MouseEvent } from 'react';
import { RSVPDialog } from './rsvp-dialog';
import {
  bindTrigger,
  bindMenu,
  usePopupState
} from 'material-ui-popup-state/hooks';
import { useUpsellOffering } from '@/entitlements/hooks/use-upsell-offering';
import { useUpdatedValue } from '@/hooks/use-updated-value';
dayjs.extend(utc);
dayjs.extend(timezone);

const LiveEventDatetime = dynamic(
  () => import('./live-event-datetime').then((mod) => mod.LiveEventDatetime),
  { ssr: false }
);

export type LiveEventHeaderProps = {
  entity: EntityItem;
};

export function LiveEventHeader({ entity }: LiveEventHeaderProps) {
  const { data: liveEvent } = useGetEntity({ id: entity?.id });
  const [rsvpDialogOpen, setRSVPDialogOpen] = useState<boolean>(false);
  const { data: eventRSVP } = useGetEventRsvp(entity.id);
  const { mutateAsync: createRSVP } = useCreateRsvp();
  const { mutateAsync: deleteRSVP } = useDeleteRsvp();
  const { i18n } = useLingui();
  const popupState = usePopupState({ variant: 'popover' });

  useOnUpdateEntity({ id: entity.id });

  const { isUltraOrCHPCUser, isEntitled, showUpsell } = useUpsellOffering({
    requiredEntitlements: entity.requiredEntitlements as
      | string[]
      | null
      | undefined,
    entityId: entity.id,
    entityType: entity.entityType as EntityType
  });

  const entitlementsRef = useUpdatedValue({ isUltraOrCHPCUser, isEntitled });

  const handleOnDialogClose = useCallback(() => {
    setRSVPDialogOpen(false);
  }, [setRSVPDialogOpen]);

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
        if (
          !(entity.requiredEntitlements || []).length ||
          entitlementsRef.current.isEntitled
        ) {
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
        // todo else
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

  return (
    <>
      <Box id="live-event-header">
        <Box
          id="live-event-header-title-row"
          display="flex"
          flexDirection="row"
          justifyContent="space-between"
        >
          <PageTitle title={liveEvent?.title} />

          {liveEvent?.liveState === EntityLiveState.UPCOMING && (
            <>
              <Button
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
              >
                {!eventRSVP ? (
                  <Trans id="common.rsvp">RSVP</Trans>
                ) : (
                  <Trans id="learn.event.rsvp.attending">You are going</Trans>
                )}
              </Button>
              <Menu {...bindMenu(popupState)}>
                <MenuItem onClick={handleClickCancelRSVP}>
                  <Trans id="learn.event.rsvp.cancel">Cancel RSVP</Trans>
                </MenuItem>
              </Menu>
            </>
          )}
        </Box>

        {liveEvent?.liveState === EntityLiveState.UPCOMING && (
          <LiveEventDatetime entity={entity} />
        )}
      </Box>
      <RSVPDialog
        open={rsvpDialogOpen}
        onClose={handleOnDialogClose}
        entity={entity}
      />
    </>
  );
}
