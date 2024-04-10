'use client';

import { useState, useRef } from 'react';
import { useLingui } from '@lingui/react';
import { Trans } from '@lingui/macro';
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
import 'react-quill/dist/quill.snow.css';
import { GetMediaItem } from '../types';
import { Markdown } from '@/components/markdown';
import { Note } from '@/API';
import { useNote } from '../api/use-note';

export type NoteEditorProps = {
  media: GetMediaItem;
  theme?: 'bubble' | 'snow';
  note?: Note;
  mode?: 'view' | 'edit';
}

const DarkModeBox = styled(Box)(({ theme }) => ({
  '& .ql-editor.ql-blank:before': {
    color: theme.palette.text.secondary
  },
  borderColor: theme.palette.grey[50]
}));

export function NoteEditor({ media, note, theme = 'snow', mode = 'edit' }: NoteEditorProps) {
  const [isEditing, setIsEditing] = useState(mode === 'edit');
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const mui = useTheme();
  const { i18n } = useLingui();
  const editorContentDefault = note?.content ?? '<p><br></p>';
  const [value, setValue] = useState(editorContentDefault);
  const editorRef = useRef<ReactQuill>();
  const ReactQuillContainer = mui.palette.mode === 'light' ? Box : DarkModeBox;
  const { createNoteMutation, updateNoteMutation, deleteNoteMutation } = useNote();

  const saveNewNote = async () => {
    const content = editorRef.current?.unprivilegedEditor?.getHTML()!;
    const video = document.getElementsByTagName('video')[0];
    const mediaTime = video ? Math.floor(video.currentTime) as number : 0;
    await createNoteMutation.mutateAsync({ noteMediaId: media.id, content, mediaTime });
    editorRef.current!.getEditor().setContents(editorContentDefault as any);
  };

  const updateNote = async () => {
    try {
      const content = editorRef.current?.unprivilegedEditor?.getHTML()!;
      const video = document.getElementsByTagName('video')[0];
      const mediaTime = video ? Math.floor(video.currentTime) as number : 0;
      await updateNoteMutation.mutateAsync({ id: note!.id, content, mediaTime });
      setIsEditing(false);
    } catch (e) {
      console.log(e);
    } 
  }

  const deleteNote = async () => {
    try {
      await deleteNoteMutation.mutateAsync({ id: note!.id });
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
            placeholder={i18n.t('note-editor.placeholder')}
            modules={{
              toolbar: {
                container: [['bold', 'italic', 'underline'], [{ list: 'ordered' }, { list: 'bullet' }], ['link']],
              }
            }}
          />
          <Box sx={{ position: 'absolute', bottom: '30px', right: '15px' }}>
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
