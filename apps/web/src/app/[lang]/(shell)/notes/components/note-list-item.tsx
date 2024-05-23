'use client';
import { useState, useRef, useEffect, MouseEvent } from 'react';
// import Image from 'next/image';
// import Link from 'next/link';
import { useLingui } from '@lingui/react';
import { Trans } from '@lingui/macro';
import * as changeCase from 'change-case';
import sanitizeHtml from 'sanitize-html';
import { useTheme } from '@mui/material';
import { styled } from '@mui/material/styles';
import Box from '@mui/material/Box';
import IconButton from '@mui/material/IconButton';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import MenuIcon from '@mui/icons-material/MoreVert';
import PushPinIcon from '@mui/icons-material/PushPin';
import PushPinOutlinedIcon from '@mui/icons-material/PushPinOutlined';
import ReactQuill from 'react-quill';
import 'react-quill/dist/quill.bubble.css';
import { authStore } from '@/stores/auth-store';
import { useUpdateNote } from '../api/update';
import { useDeleteNote } from '../api/delete';
import { EntityType, Note } from '@/__generated__/API';
import { useDebounceCallback } from 'usehooks-ts';

const DarkModeBox = styled(Box)(({ theme }) => ({
  '& .ql-editor.ql-blank:before': {
    color: theme.palette.text.secondary,
  },
  borderColor: theme.palette.grey[50],
}));

export type NoteListItemProps = {
  note: Note;
};

export function NoteListItem({ note }: NoteListItemProps) {
  const [value, setValue] = useState(note.content);
  const editorRef = useRef<ReactQuill>();
  const mui = useTheme();
  const { i18n } = useLingui();
  const ReactQuillContainer = mui.palette.mode === 'light' ? Box : DarkModeBox;
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const isSignedIn = authStore.useTracked.isSignedIn();

  const { mutateAsync: updateNoteMutation } = useUpdateNote();
  const { mutateAsync: deleteNoteMutation } = useDeleteNote();

  const updateNote = async (input: any) => {
    if (note) {
      try {
        input.id = note.id;
        input.content = sanitizeHtml(
          editorRef.current?.unprivilegedEditor?.getHTML() ?? ''
        );
        await updateNoteMutation(input);
      } catch (e) {
        console.log('error: ', e);
      }
    }
  };

  const deleteNote = async () => {
    try {
      analytics.track('Click', {
        element_id: 'notes-pin-note-button',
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
      element_id: 'notes-delete-note-button',
      type: 'BUTTON',
    });
    await updateNote({
      id: note.id,
      pinned: note.pinned === false ? true : false,
    });
  };

  const debouncedUpdate = useDebounceCallback(
    async (content) => {
      try {
        await updateNote({
          id: note.id,
          content,
        });
      } catch (e) {
        console.log('update error: ', e);
      }
    },
    500,
    { maxWait: 2000 }
  );

  useEffect(() => () => debouncedUpdate.flush(), [debouncedUpdate]);

  // TODO: Add second query to populate entity
  // const image = note.entity?.images?.items[0];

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

  return (
    <Box sx={{ mb: 1 }}>
      <Box sx={{ display: 'flex', flexDirection: 'row', flexGrow: 1 }}>
        <Box sx={{ display: 'flex', flexDirection: 'row', flexGrow: 1 }}>
          {/* {image && (
            <Image
              src={image?.url}
              width={image?.width!}
              height={image?.height!}
              alt={`${note.entity?.title}`}
              style={{ width: '108px', height: 'auto', marginBottom: '8px' }}
            />
          )} */}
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
                {noteEntityType(note.entityType!)}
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
              {/* <strong>{note.entity?.title}</strong> */}
            </Typography>
          </Box>
        </Box>
      </Box>
      <Box sx={{ p: 0, borderLeft: '5px solid', borderColor: 'divider' }}>
        <ReactQuillContainer
          data-testid="react-quill-container"
          sx={{
            position: 'relative',
            display: 'block',
            px: 0,
            pb: 3,
            borderRadius: '5px',
            '& .ql-editor': {
              fontSize: '18px',
              color: 'text.secondary',
            },
          }}
        >
          <ReactQuill
            id="react-quill"
            ref={editorRef as any}
            theme="bubble"
            value={value}
            onChange={(val) => {
              const content =
                editorRef.current?.unprivilegedEditor?.getHTML() ?? '';
              setValue(content);
              debouncedUpdate(content);
            }}
            placeholder={i18n.t('note-editor.placeholder')}
            modules={{
              toolbar: {
                container: [
                  ['bold', 'italic', 'underline'],
                  [{ list: 'ordered' }, { list: 'bullet' }],
                  ['link'],
                ],
              },
            }}
          />
        </ReactQuillContainer>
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
    </Box>
  );
}
