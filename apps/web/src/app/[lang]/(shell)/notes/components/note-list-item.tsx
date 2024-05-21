'use client';
import { useState, useRef, useEffect, MouseEvent } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useLingui } from '@lingui/react';
import { Trans } from '@lingui/macro';
import { useQueryClient, useMutation, QueryKey } from '@tanstack/react-query';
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
import { useGraphqlClient } from '@/utils/amplify-utils-client';
import { authStore } from '@/stores/auth-store';
// import { UpdateNote } from '../graphql/update-note.generated';
// import { DeleteNote } from '../../learn/graphql/mutations/delete-note.generated';
// import { ListAllNotesQuery } from '../graphql/list-all-notes.generated';
import {
  DeleteNoteInput,
  EntityType,
  Note,
  UpdateNoteInput,
} from '@/__generated__/API';
import { useDebounceCallback } from 'usehooks-ts';

const DarkModeBox = styled(Box)(({ theme }) => ({
  '& .ql-editor.ql-blank:before': {
    color: theme.palette.text.secondary,
  },
  borderColor: theme.palette.grey[50],
}));

export type NoteListItemProps = {
  note: Note;
  queryKey: QueryKey;
};

export function NoteListItem({ note, queryKey }: NoteListItemProps) {
  const [value, setValue] = useState(note.content);
  const editorRef = useRef<ReactQuill>();
  const mui = useTheme();
  const { i18n } = useLingui();
  const ReactQuillContainer = mui.palette.mode === 'light' ? Box : DarkModeBox;
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  // const user = authStore.get.user();
  const queryClient = useQueryClient();
  // const graphqlClient = useGraphqlClient();

  // const { mutateAsync: updateNoteMutation } = useMutation({
  //   mutationFn: async (variables: { input: UpdateNoteInput }) => {
  //     const response = await graphqlClient.graphql({
  //       query: UpdateNote,
  //       variables: variables as any,
  //     });
  //     if (response.errors?.length) {
  //       throw response.errors;
  //     }
  //     return response.data;
  //   },
  //   onMutate: async (variables) => {
  //     await queryClient.cancelQueries({ queryKey });
  //     const previousNotes =
  //       queryClient.getQueryData<ListAllNotesQuery>(queryKey);
  //     queryClient.setQueryData<ListAllNotesQuery>(queryKey, (old) => {
  //       const newData: any = { ...old };
  //       for (let i = 0; i < (newData.pages ?? []).length; i++) {
  //         const page = newData.pages[i];
  //         for (let j = 0; j < page.notes.items.length; j++) {
  //           const note = page.notes.items[j];
  //           if (note && note.id === variables.input?.id) {
  //             note.content = variables.input?.content ?? '';
  //             note.entityPosition = variables.input?.entityPosition ?? 0;
  //             note.pinned = variables.input?.pinned ?? note.pinned;
  //             note._version++;
  //             newData.pages[i].notes.items[j] = note;
  //           }
  //         }
  //       }
  //       return newData;
  //     });
  //     return { previousNotes };
  //   },
  //   onError: (error, updatedNote, context) => {
  //     console.error('Error updating record: ', error, updatedNote);
  //     queryClient.setQueryData(queryKey, context?.previousNotes);
  //   },
  // });

  // const { mutateAsync: deleteNoteMutation } = useMutation({
  //   mutationFn: async (variables: { input: DeleteNoteInput }) => {
  //     const response = await graphqlClient.graphql({
  //       query: DeleteNote,
  //       variables: variables as any,
  //     });
  //     if (response.errors?.length) {
  //       throw response.errors;
  //     }
  //     return response.data;
  //   },
  //   onMutate: async (variables) => {
  //     await queryClient.cancelQueries({ queryKey });
  //     const previousNotes =
  //       queryClient.getQueryData<ListAllNotesQuery>(queryKey);

  //     queryClient.setQueryData<ListAllNotesQuery>(queryKey, (old) => {
  //       const newData = { ...old } as any;
  //       for (let i = 0; i < (newData.pages ?? []).length; i++) {
  //         const page = newData.pages[i];
  //         const newItems = [];
  //         for (let j = 0; j < page.notes.items.length; j++) {
  //           const note = page.notes.items[j];
  //           if (note && note.id !== variables.input?.id) {
  //             newItems.push(note);
  //           }
  //         }
  //         page.notes.items = newItems;
  //         newData.pages[i] = page;
  //       }
  //       newData.pageParams = [];
  //       return newData;
  //     });
  //     return { previousNotes };
  //   },
  //   onError: (error, updatedNote, context) => {
  //     console.error('Error deleting record: ', error, updatedNote);
  //     queryClient.setQueryData(queryKey, context?.previousNotes);
  //   },
  // });

  const updateNote = async (input: UpdateNoteInput) => {
    if (note) {
      try {
        input.id = note.id;
        // input._version = note._version;
        input.content = sanitizeHtml(
          editorRef.current?.unprivilegedEditor?.getHTML() ?? ''
        );
        // await updateNoteMutation({ input });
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
      // await deleteNoteMutation({
      //   input: {
      //     id: note.id,
      //     // _version: note._version,
      //   },
      // });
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
      // _version: note._version,
    });
  };

  const debouncedUpdate = useDebounceCallback(
    async (content) => {
      try {
        await updateNote({
          id: note.id,
          // _version: note._version,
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
            // disabled={!user}
            disabled={true}
          >
            <Trans id="note-editor.delete">Delete</Trans>
          </MenuItem>
        </Menu>
      </Box>
    </Box>
  );
}
