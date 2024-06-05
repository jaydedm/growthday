'use client';
import { useState, useRef, useEffect, MouseEvent, LegacyRef } from 'react';
import { MDXEditorMethods } from '@mdxeditor/editor';
import Image from 'next/image';
import Link from 'next/link';
import { useLingui } from '@lingui/react';
import { Trans } from '@lingui/macro';
import * as changeCase from 'change-case';
import Box from '@mui/material/Box';
import IconButton from '@mui/material/IconButton';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import Skeleton from '@mui/material/Skeleton';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import MenuIcon from '@mui/icons-material/MoreVert';
import PushPinIcon from '@mui/icons-material/PushPin';
import PushPinOutlinedIcon from '@mui/icons-material/PushPinOutlined';
import { authStore } from '@/stores/auth-store';
import { useUpdateNote } from '../api/update';
import { useDeleteNote } from '../api/delete';
import { EntityType, Note } from '@/__generated__/API';
import { useDebounceCallback } from 'usehooks-ts';
import { NoteEditor } from '../../learn/components/note-editor';
import { Markdown } from '@/components/markdown';
import sanitize from 'sanitize-html';
import { getEntity } from '@/api/entities/get';
import { EntityItem } from '@/api/entities/types';
import { useGetEntity } from '@/api/entities/use-get-entity';
import { NoteItem } from '../types';

export type NoteListItemProps = {
  note: NoteItem;
  selected: boolean;
  onClick: () => void;
};

export function NoteListItem({ note, selected, onClick }: NoteListItemProps) {
  const { i18n } = useLingui();
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const isSignedIn = authStore.useTracked.isSignedIn();
  const editorRef = useRef<MDXEditorMethods>();
  const { mutateAsync: updateNote } = useUpdateNote();
  const { mutateAsync: deleteNoteMutation } = useDeleteNote();

  const deleteNote = async () => {
    try {
      analytics.track('Click', {
        element_id: 'notes-delete-note-button',
        type: 'BUTTON',
      });
      await deleteNoteMutation({ id: note.id });
      setAnchorEl(null);
    } catch (e) {
      console.log('error: ', e);
    }
  };

  const togglePinned = async () => {
    analytics.track('Click', {
      element_id: 'notes-pin-note-button',
      type: 'BUTTON',
    });
    await updateNote({
      ...note,
      pinned: note.pinned === false ? true : false,
      owner: note.owner!
    });
  };

  const handleChange = useDebounceCallback(
    async (content) => {
      try {
        await updateNote({
          ...note,
          content,
          owner: note.owner!
        });
      } catch (e) {
        console.log('update error: ', e);
      }
    },
    1000
  );

  const { data: entity, isLoading: entityLoading } = useGetEntity({ slugId: note.entityId });

  const image = entity && (entity?.images as any).length ? (entity?.images as any)[0] : null;

  const getUrl = () => {
    if (entity?.rootSlugId) {
      return `/learn/courses/${entity.rootSlugId}/${entity.slugId}`;
    }
    return `/learn/replays/${entity?.slugId}`;
  }

  const noteEntityType = (entityType: EntityType) => {
    let translated;
    switch (entityType) {
      case EntityType.COURSE:
        translated = i18n.t('notes.course');
        break;
      case EntityType.COURSE_CHAPTER:
        translated = i18n.t('notes.course-chapter');
        break;
      case EntityType.COURSE_LESSON:
        translated = i18n.t('notes.course-lesson');
        break;
      case EntityType.DAILYFIRE:
        translated = i18n.t('notes.daily-fire');
        break;
      case EntityType.FEATURED_VIDEO:
        translated = i18n.t('notes.featured-video');
        break;
      case EntityType.REPLAY:
        translated = i18n.t('notes.replay');
        break;
      default:
        translated = '';
    }
    return changeCase.capitalCase(translated).toUpperCase();
  };

  useEffect(() => () => handleChange.flush(), [handleChange]);

  return (
    <Box>
      <Box sx={{ display: 'flex', flexDirection: 'row', flexGrow: 1 }}>
        <Box sx={{ display: 'flex', flexDirection: 'row', flexGrow: 1 }}>
          {note && note.entityId && entityLoading && (
            <Skeleton variant="rectangular" width={120} height={60} />
          )}
          {image && (
            <Link href={getUrl()!} passHref>
              <Image
                src={image?.url}
                width={image?.width}
                height={image?.height}
                alt={`${entity?.title}`}
                style={{ width: '108px', height: 'auto' }}
              />
            </Link>
          )}
          <Box sx={{ ml: 2, width: '100%' }}>
            <Box
              sx={{
                display: 'flex',
                flexDirection: 'row',
                flexGrow: 1,
                justifyContent: 'space-between',
              }}
            >
              <Typography
                variant="body2"
                component="span"
                sx={{ fontSize: '10px' }}
              >
                {noteEntityType(note.entityType! as any)}
              </Typography>
              <Stack spacing={2}>
                <IconButton
                  data-testid="notes-pin-note-button"
                  id="notes-pin-note-button"
                  sx={{ height: 20, width: 20 }}
                  onClick={togglePinned}
                >
                  {note.pinned ? (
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
                      type: 'BUTTON',
                    });
                    setAnchorEl(event.currentTarget);
                  }}
                >
                  <MenuIcon sx={{ height: 20, width: 20 }} />
                </IconButton>
              </Stack>
            </Box>
            <Typography variant="body1" sx={{ fontSize: '16px' }}>
              <strong>{entity?.title}</strong>
            </Typography>
          </Box>
        </Box>
      </Box>

      {selected ? (
        <Box data-testid="note-editor-container" sx={{ mt: 1 }}>
          <NoteEditor
            editorRef={editorRef as LegacyRef<MDXEditorMethods>}
            value={note?.content}
            onChange={handleChange}
            containerSx={{ minHeight: 'auto', maxHeight: 'auto' }}
          />
        </Box>
      ) : (
        <Box data-testid="note-preview-container" sx={{ mt: 1, p: 2, borderLeft: '5px solid', borderColor: 'divider' }}  onClick={() => onClick()}>
          <Markdown sx={{ minHeight: '50px' }}>{sanitize(note.content)}</Markdown>
        </Box>
      )}

      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={() => setAnchorEl(null)}
        anchorOrigin={{
          vertical: 'top',
          horizontal: 'left',
        }}
        transformOrigin={{
          vertical: 'top',
          horizontal: 'left',
        }}
        elevation={2}
      >
        <MenuItem
          data-testid="notes-delete-note-button"
          id="notes-delete-note-button"
          onClick={deleteNote}
          disabled={!isSignedIn}
        >
          <Trans id="note-editor.delete">Delete</Trans>
        </MenuItem>
      </Menu>

    </Box>
  );
}
