'use client';

import { useCallback, useState } from 'react';
import dayjs from 'dayjs';
import timezone from 'dayjs/plugin/timezone';
import utc from 'dayjs/plugin/utc';
import { useLingui } from '@lingui/react';
import { Trans } from '@lingui/macro';
import { EntityItem } from '@/api/entities/types';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import { useOnUpdateEntity } from '@/api/entities/use-on-update-entity';
import { PageTitle } from '@/components/page-title';
import { useGetEntity } from '@/api/entities/use-get-entity';
import { EntityLiveState } from '@/__generated__/API';
import { LiveEventDatetime } from './live-event-datetime';
import { RSVPDialog } from './rsvp-dialog';
import { useGetEventRsvp } from '@/api/events/rsvp/read-client';
import { useCreateRsvp, CreateRSVPInput } from '@/api/events/rsvp/create';
import { useDeleteRsvp, DeleteRSVPInput } from '@/api/events/rsvp/delete';
import { snackbarStore } from '@/stores/snackbar-store';
dayjs.extend(utc);
dayjs.extend(timezone);

export type LiveEventHeaderProps = {
  entity: EntityItem;
};

export function LiveEventHeader({ entity }: LiveEventHeaderProps) {
  const { data: liveEvent } = useGetEntity({ slugId: entity?.slugId });
  const [rsvpDialogOpen, setRSVPDialogOpen] = useState<boolean>(false);
  const { data: eventRSVP } = useGetEventRsvp(entity.slugId);
  const { mutateAsync: createRSVP } = useCreateRsvp();
  const { mutateAsync: deleteRSVP } = useDeleteRsvp();
  const { i18n } = useLingui();

  useOnUpdateEntity({ slugId: entity.slugId });

  const handleOnDialogClose = useCallback(() => {
    setRSVPDialogOpen(false);
  }, [rsvpDialogOpen, setRSVPDialogOpen]);

  const handleRSVPClick = async () => {
    analytics.track('Click', {
      element_id: 'event-rsvp-button',
      parent_id: 'Events',
      type: 'BUTTON',
      context: {
        state: eventRSVP ? 'CANCEL' : 'CONFIRM'
      }
    });
    if (!eventRSVP) {
      // create RSVP
      const createInput: CreateRSVPInput = {
        parentId: entity.slugId,
        eventStartTime: entity.startTime ?? ''
      };
      try {
        await createRSVP(createInput);
        // open dialog
        setRSVPDialogOpen(true);
        analytics.track('Element Visible', {
          element_id: `rsvp-dialog`,
          parent_id: 'Events',
          type: 'MODAL'
        });
      } catch (e) {
        snackbarStore.set.create(
          'error',
          i18n.t({
            id: 'rsvp.errors.create',
            message: 'Error sending RSVP. Please try again later!'
          })
        );
      }
    } else {
      // remove RSVP
      const deleteInput: DeleteRSVPInput = {
        parentId: entity.slugId
      };
      try {
        await deleteRSVP(deleteInput);
      } catch (e) {
        snackbarStore.set.create(
          'error',
          i18n.t({
            id: 'rsvp.errors.delete',
            message: 'Error canceling RSVP. Please try again later!'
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
            <Button
              id="event-rsvp-button"
              variant="contained"
              onClick={handleRSVPClick}
            >
              {!eventRSVP ? (
                <Trans id="common.rsvp">RSVP</Trans>
              ) : (
                <Trans id="common.cancel">Cancel</Trans>
              )}
            </Button>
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
