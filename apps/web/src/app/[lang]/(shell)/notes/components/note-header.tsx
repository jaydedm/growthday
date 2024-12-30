'use client';

import {
  EntityType,
  NoteParentType,
  NotePinnedState
} from '@/__generated__/API';
import { useGetEntity } from '@/api/entities/use-get-entity';
import { useDeleteNote } from '@/api/notes/delete';
import { NoteItem } from '@/api/notes/types';
import { useUpdateNote } from '@/api/notes/update';
import { useAuthStore } from '@/stores/auth-store-provider';
import { getEntityPath } from '@/utils/get-entity-path';
import { Trans } from '@lingui/macro';
import { useLingui } from '@lingui/react';
import MenuIcon from '@mui/icons-material/MoreVert';
import PushPinIcon from '@mui/icons-material/PushPin';
import PushPinOutlinedIcon from '@mui/icons-material/PushPinOutlined';
import { Link } from '@mui/material';
import Box from '@mui/material/Box';
import IconButton from '@mui/material/IconButton';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import Skeleton from '@mui/material/Skeleton';
import Stack from '@mui/material/Stack';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import { styled } from '@mui/material/styles';
import { CSSProperties } from '@mui/material/styles/createMixins';
import dayjs from 'dayjs';
import timezone from 'dayjs/plugin/timezone';
import utc from 'dayjs/plugin/utc';
import Image from 'next/image';
import { MouseEvent, useState } from 'react';
import { getNoteEntityTypeText } from '../notes-util';
import { useGetMeetup } from '../../meetups/api/get/get-client';
import urlJoin from 'proper-url-join';
import { ParentEntityItem } from '@/api/entities/types';
import { getChallengePath } from '../../learn/utils/challenge-utils';

dayjs.extend(utc);
dayjs.extend(timezone);

export type NoteHeaderProps = {
  note: NoteItem;
};

const TruncatedTypography = styled(Typography)({
  whiteSpace: 'nowrap',
  overflow: 'hidden',
  textOverflow: 'ellipsis',
  width: '100%'
} as CSSProperties);

const Badge = ({ type }: { type: string }) => {
  return (
    <Box
      sx={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '2px 8px',
        border: '1px solid',
        borderColor: (theme) => 'divider',
        borderRadius: '10px',
        backgroundColor: (theme) => theme.palette.background.default,
        gap: '10px'
      }}
    >
      <Typography
        variant="subtitle2"
        sx={{
          fontWeight: 500,
          fontSize: '10px',
          color: 'text.secondary'
        }}
      >
        {type}
      </Typography>
    </Box>
  );
};

export function NoteHeader({ note }: NoteHeaderProps) {
  const authStore = useAuthStore();
  const { i18n } = useLingui();
  const { mutateAsync: updateNote } = useUpdateNote();
  const { mutateAsync: deleteNote } = useDeleteNote();
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const userId = authStore.useTracked.userId();

  const { data: entity, isLoading: entityLoading } = useGetEntity({
    id: note?.entityId
  });

  const { data: course, isLoading: rootEntityLoading } = useGetEntity({
    id: entity?.rootEntityId || ''
  });

  const { data: meetup, isLoading: meetupLoading } = useGetMeetup(
    note.parentType === NoteParentType.MEETUP ? note.parentId : ''
  );

  const loading = entityLoading || rootEntityLoading || meetupLoading;

  const getUrl = () =>
    note.parentType === NoteParentType.MEETUP
      ? urlJoin('meetups', note.parentId)
      : entity?.entityType === EntityType.CHALLENGE
        ? getChallengePath(entity as unknown as ParentEntityItem, note.parentId)
            .href
        : getEntityPath(entity);

  const togglePinned = async () => {
    analytics.track('Click', {
      element_id: 'notes-pin-note-button',
      type: 'BUTTON'
    });
    await updateNote({
      ...note,
      pinnedState:
        note.pinnedState === NotePinnedState.PINNED
          ? NotePinnedState.UNPINNED
          : NotePinnedState.PINNED,
      entityType: note.entityType as EntityType,
      parentType: note.parentType as NoteParentType
    });
  };

  const handleDelete = async () => {
    try {
      analytics.track('Click', {
        element_id: 'notes-delete-note-button',
        type: 'BUTTON'
      });
      if (userId) {
        await deleteNote({
          owner: userId,
          entityId: note.entityId,
          parentId: note.parentId
        });
      }
      setAnchorEl(null);
    } catch (e) {
      console.log('error: ', e);
    }
  };

  const image =
    entity && ((entity?.images as any) || []).length
      ? (entity?.images as any)[0]
      : meetup
        ? meetup.thumbnail
        : null;

  const title =
    entity && course
      ? course.title
      : entity
        ? entity?.title
        : meetup?.title || null;
  const subtitle = entity && course ? entity.title : null;
  const linkHref = getUrl()!;
  return (
    <>
      <Box display="flex">
        {loading && note.entityId && (
          <Box width="120px" flexShrink={0} sx={{ mr: 1 }}>
            <Skeleton variant="rectangular" width={'108px'} height={'60px'} />
          </Box>
        )}
        {!loading && image && (
          <Box width="120px" flexShrink={0} sx={{ mr: 1 }}>
            <Link href={linkHref}>
              <Image
                src={image?.url}
                width={image?.width}
                height={image?.height}
                alt={`${title}`}
                style={{ width: '108px', height: 'auto' }}
              />
            </Link>
          </Box>
        )}
        <Box flexGrow={1} overflow="hidden">
          <Box
            display="flex"
            flexGrow={1}
            overflow="hidden"
            sx={{ justifyContent: 'space-between' }}
          >
            {entityLoading && (
              <Skeleton
                variant="rounded"
                width={'100px'}
                height={'22px'}
                sx={{
                  borderRadius: '10px'
                }}
              />
            )}
            {(entity || meetup) && (
              <Badge
                type={getNoteEntityTypeText(
                  i18n,
                  (course ? course : entity)?.entityType as any,
                  note.parentType as NoteParentType
                )}
              />
            )}
            <Box>
              <Stack spacing={2}>
                <Typography
                  component="span"
                  sx={{ fontSize: '12px', lineHeight: '16px' }}
                >
                  {dayjs.tz(note?.createdAt as any).format('MMMM D, YYYY')}
                </Typography>
                <IconButton
                  data-testid="notes-pin-note-button"
                  id="notes-pin-note-button"
                  sx={{ height: 20, width: 20 }}
                  onClick={togglePinned}
                >
                  {note?.pinnedState == NotePinnedState.PINNED ? (
                    <PushPinIcon sx={{ height: 20, width: 20 }} />
                  ) : (
                    <PushPinOutlinedIcon sx={{ height: 20, width: 20 }} />
                  )}
                </IconButton>
                <IconButton
                  data-testid="notes-note-menu-button"
                  id="notes-note-menu-button"
                  sx={{ height: 20, width: 20 }}
                  onClick={(event: MouseEvent<HTMLElement>) => {
                    analytics.track('Click', {
                      element_id: 'notes-note-menu-button',
                      type: 'BUTTON'
                    });
                    setAnchorEl(event.currentTarget);
                  }}
                >
                  <MenuIcon sx={{ height: 20, width: 20 }} />
                </IconButton>
              </Stack>
            </Box>
          </Box>

          {loading && (
            <Skeleton variant="text" sx={{ mt: 1 }} width={'200px'} />
          )}
          {!loading && (
            <Tooltip title={title} placement="top-start">
              <Link href={linkHref}>
                <TruncatedTypography variant="body1" sx={{ mt: 1 }}>
                  {title}
                </TruncatedTypography>
              </Link>
            </Tooltip>
          )}

          {subtitle && (
            <Tooltip title={subtitle} placement="top-start">
              <Link href={linkHref}>
                <TruncatedTypography variant="body1">
                  {subtitle}
                </TruncatedTypography>
              </Link>
            </Tooltip>
          )}
        </Box>
      </Box>

      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={() => setAnchorEl(null)}
        anchorOrigin={{
          vertical: 'top',
          horizontal: 'left'
        }}
        transformOrigin={{
          vertical: 'top',
          horizontal: 'left'
        }}
        elevation={2}
      >
        <MenuItem
          data-testid="notes-delete-note-button"
          id="notes-delete-note-button"
          onClick={handleDelete}
        >
          <Trans id="note-editor.delete">Delete</Trans>
        </MenuItem>
      </Menu>
    </>
  );
}
