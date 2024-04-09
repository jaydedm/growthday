'use client';

import { useState, useRef } from 'react';
import { Trans } from '@lingui/macro';
import { generateClient } from 'aws-amplify/api';
import { useTheme } from '@mui/material';
import { styled } from '@mui/material/styles';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import IconButton from '@mui/material/IconButton';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import MenuIcon from '@mui/icons-material/MoreVert';
import VideoCamIcon from '@mui/icons-material/VideocamOutlined';
import ReactQuill from 'react-quill';
import 'react-quill/dist/quill.bubble.css';
import { CreateNote } from '../graphql/create-note.generated';
import { UpdateNote } from '../graphql/update-note.generated';
import { DeleteNote } from '../graphql/delete-note.generated';
import { GetMediaItem, ListNote } from '../types';
import { Markdown } from '@/components/markdown';

export type NoteEditorProps = {
  media: GetMediaItem;
  theme?: 'bubble' | 'snow';
  note?: ListNote;
  mode?: 'view' | 'edit';
  sync: () => void;
}

const DarkModeBox = styled(Box)(({ theme }) => ({
  '& .ql-editor.ql-blank:before': {
    color: theme.palette.text.secondary
  },
  borderColor: theme.palette.grey[50]
}));

export function NoteEditor({ media, note, theme = 'bubble', mode = 'edit', sync }: NoteEditorProps) {
  const [isEditing, setIsEditing] = useState(mode === 'edit');
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const mui = useTheme();
  const editorContentDefault = note?.content ?? '<p><br></p>';
  const [value, setValue] = useState(editorContentDefault);
  const editorRef = useRef<ReactQuill>();
  const ReactQuillContainer = mui.palette.mode === 'light' ? Box : DarkModeBox;
  const client = generateClient();

  const saveNewNote = async () => {
    try {
      const content = editorRef.current?.unprivilegedEditor?.getHTML()!;
      const video = document.getElementsByTagName('video')[0];
      const mediaTime = video ? Math.floor(video.currentTime) as number : 0;
      await client.graphql({ query: CreateNote, variables: { noteMediaId: media.id, content, mediaTime: mediaTime! } });
      await sync();
      editorRef.current!.getEditor().setContents(editorContentDefault as any);
    } catch (e) {
      console.log(e);
    }
  };

  const updateNote = async () => {
    try {
      const content = editorRef.current?.unprivilegedEditor?.getHTML()!;
      await client.graphql({ query: UpdateNote, variables: { id: note!.id, content } });
      await sync();
      setIsEditing(false);
    } catch (e) {
      console.log(e);
    } 
  }

  const deleteNote = async () => {
    try {
      await client.graphql({ query: DeleteNote, variables: { id: note!.id } });
      await sync();
      setAnchorEl(null);
    } catch (e) {
      console.log(e);
    } 
  }

  const toTwoDigits = (val: number) => (val)
    .toLocaleString('en-US', { minimumIntegerDigits: 2, useGrouping: false });

  const displayTime = (sec: number) => {
    var h = toTwoDigits(Math.floor(sec / 3600));
    var m = toTwoDigits(Math.floor(sec % 3600 / 60));
    var s = toTwoDigits(Math.floor(sec % 3600 % 60));
    return `${h}:${m}:${s}`;
  };

  return (
    <>
      {isEditing && (
        <ReactQuillContainer
          sx={{
            position: 'relative',
            display: 'block',
            px: 1,
            pb: 3,
            border: 1,
            borderColor: 'lightGray',
            borderRadius: '5px',
            '& .ql-editor': {
              minHeight: '120px',
              fontSize: '16px'
            },
          }}
        >
          <ReactQuill
            id="react-quill"
            ref={editorRef as any}
            theme={theme}
            value={value}
            onChange={setValue}
            placeholder={'Write personal notes.'}
            modules={{
              toolbar: {
                container: [['bold', 'italic', 'underline'], [{ list: 'ordered' }, { list: 'bullet' }], ['link']],
              }
            }}
          />
          <Box sx={{ position: 'absolute', bottom: '10px', right: '10px' }}>
            {
              editorRef.current &&
              editorRef.current?.unprivilegedEditor?.getHTML() !== editorContentDefault && (
                <Button
                  variant="contained"
                  size="small"
                  onClick={note ? updateNote : saveNewNote}
                >
                  {note ? (
                    <Trans id="note-editor.update">Update</Trans>
                  ) : (
                    <Trans id="note-editor.save">Save</Trans>
                  )}
                </Button>
              )
            }
            {note && (
              <Button
                variant="text"
                size="small"
                onClick={() => {
                  setIsEditing(false);
                }}
              >
                <Trans id="note-editor.cancel">Cancel</Trans>
              </Button>
            )}
          </Box>
        </ReactQuillContainer>
      )}
      {!isEditing && note && (
        <Box>
          <Box sx={{ display: 'flex', flexDirection: 'row', width: '100%', justifyContent: 'space-between' }}>
            <Button
              variant="text"
              onClick={() => {
                const video = document.getElementsByTagName('video')[0];
                const isPaused = video.paused;
                if (!isPaused) video.pause();
                video.currentTime = note!.mediaTime!;
                if (!isPaused) video.play();
              }}
            >
              <VideoCamIcon sx={{ mr: 1 }} />
              {displayTime(note!.mediaTime!)}
            </Button>

            <IconButton
              size="small"
              onClick={(event: React.MouseEvent<HTMLElement>) => {
                setAnchorEl(event.currentTarget);
              }}
            >
              <MenuIcon />
            </IconButton>
          </Box>
          <Markdown color="text.secondary">{note?.content}</Markdown>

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
              onClick={() => {
                setIsEditing(true);
                setAnchorEl(null);
              }}
            >
              <Trans id="note-editor.edit">Edit</Trans>
            </MenuItem>
            <MenuItem onClick={deleteNote}>
              <Trans id="note-editor.delete">Delete</Trans>
            </MenuItem>
          </Menu>
        </Box>
      )}
    </>
  )
}
