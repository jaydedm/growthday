'use client'

import { useState } from 'react';
import { Trans } from '@lingui/macro';
import { useLingui } from '@lingui/react';
import { useTheme } from '@mui/material/styles';
import useMediaQuery from '@mui/material/useMediaQuery';
import urlJoin from 'proper-url-join';
import {
  EntityType,
  NoteParentType,
  NotePinnedState
} from '@/__generated__/API';
import { NoteItem } from '@/api/notes/types';
import { ParentEntityItem } from '@/api/entities/types';
import {
  Box,
  Menu,
  MenuItem
} from '@mui/material';
import { useUpdateNote } from '@/api/notes/update';
import { useDeleteNote } from '@/api/notes/delete';
import { useGetEntity } from '@/api/entities/use-get-entity';
import { useAuthStore } from '@/stores/auth-store-provider';
import { getEntityPath } from '@/utils/get-entity-path';
import { useGetMeetup } from '../../meetups/api/get/get-client';
import { getChallengePath } from '../../learn/utils/challenge-utils';
import { getNoteEntityTypeText } from '../notes-util';
import { NoteHeaderBadge } from './note-header-badge';
import { NoteHeaderMenu } from './note-header-menu';
import { NoteHeaderTitle } from './note-header-title';
import { NoteHeaderSubtitle } from './note-header-subtitle';
import { NoteHeaderImage } from './note-header-image';

export type NoteHeaderProps = {
  note: NoteItem;
}

export function NoteHeader({ note }: NoteHeaderProps) {
  const authStore = useAuthStore();
  const { i18n } = useLingui();
  const { mutateAsync: updateNote } = useUpdateNote();
  const { mutateAsync: deleteNote } = useDeleteNote();
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const userId = authStore.useTracked.userId();
  const theme = useTheme();
  const isSmallScreen = useMediaQuery(theme.breakpoints.down('md'));

  const { data: entity, isLoading: entityLoading } = useGetEntity({
    id: note.entityId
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
      <Box>
        {isSmallScreen && (
          <>
            <Box>
              <Box display="flex" flexGrow={1} justifyContent="space-between">
                {(entity || meetup) && (
                  <NoteHeaderBadge
                    type={getNoteEntityTypeText(
                      i18n,
                      (course ? course : entity)?.entityType as any,
                      note.parentType as NoteParentType
                    )}
                    loading={loading}
                    hidden={!entity && !meetup}
                  />
                )}
                <NoteHeaderMenu
                  note={note}
                  onPinnedClick={togglePinned}
                  onMenuClick={(event) => {
                    analytics.track('Click', {
                      element_id: 'notes-note-menu-button',
                      type: 'BUTTON'
                    });
                    setAnchorEl(event.currentTarget);
                  }}
                />
              </Box>
            </Box>
            <Box sx={{ mt: 1 }}>
              <NoteHeaderTitle
                loading={loading}
                title={title || ''}
                href={linkHref}
              />
              {subtitle && <NoteHeaderSubtitle subtitle={subtitle} href={linkHref} />}
            </Box>
            <NoteHeaderImage
              loading={loading && note.entityId !== undefined}
              title={title || ''}
              href={linkHref}
              entityType={note.entityType as EntityType}
              image={image}
            />
          </>
        )}
        {!isSmallScreen && (
          <Box display="flex" flexDirection="row">
            <NoteHeaderImage
              loading={loading && note.entityId !== undefined}
              title={title || ''}
              href={linkHref}
              entityType={note.entityType as EntityType}
              image={image}
            />
            <Box flexGrow={1}>
              <Box
                display="flex"
                flexDirection="row"
                justifyContent="space-between"
              >

                  <NoteHeaderBadge
                    type={getNoteEntityTypeText(
                      i18n,
                      (course ? course : entity)?.entityType as any,
                      note.parentType as NoteParentType
                    )}
                    loading={loading}
                    hidden={!entity && !meetup}
                  />

                {!loading && (
                  <NoteHeaderMenu
                    note={note}
                    onPinnedClick={togglePinned}
                    onMenuClick={(event) => {
                      analytics.track('Click', {
                        element_id: 'notes-note-menu-button',
                        type: 'BUTTON'
                      });
                      setAnchorEl(event.currentTarget);
                    }}
                  />
                )}
              </Box>
              <Box>
                <NoteHeaderTitle
                  loading={loading}
                  title={title || ''}
                  href={linkHref}
                />
                {subtitle && <NoteHeaderSubtitle subtitle={subtitle} href={linkHref} />}
              </Box>
            </Box>
          </Box>
        )}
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
  )
}
