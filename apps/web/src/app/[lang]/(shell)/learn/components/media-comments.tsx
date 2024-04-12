'use client';

import {
  ChangeEvent,
  Dispatch,
  RefObject,
  SetStateAction,
  useEffect,
  useRef,
  useState,
} from 'react';
import ReactQuill from 'react-quill';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Divider from '@mui/material/Divider';
import HappyFaceIcon from '@mui/icons-material/SentimentSatisfiedAlt';
import ImageIcon from '@mui/icons-material/Image';
import InsertLinkIcon from '@mui/icons-material/InsertLink';
import FormatBoldIcon from '@mui/icons-material/FormatBold';
import FormatItalicIcon from '@mui/icons-material/FormatItalic';
import FormatQuoteIcon from '@mui/icons-material/FormatQuote';
import Button from '@mui/material/Button';
import { useTheme } from '@mui/material';
import EmojiPicker, { EmojiClickData } from 'emoji-picker-react';
import 'react-quill/dist/quill.snow.css';

export default function MediaComments() {
  return (
    <Box sx={{ p: 2 }}>
      <CommentsEditor />
    </Box>
  );
}

function CommentsEditor() {
  const editorRef = useRef<ReactQuill>();
  const [value, setValue] = useState('');
  const [emojisOpen, setEmojiIsOpen] = useState(false);
  const muiTheme = useTheme();

  const darkBackground = '#666666';
  const lightBackground = '#F7F8FA';

  return (
    <Box
      sx={{
        position: 'relative',
        display: 'block',
        color: muiTheme.palette.mode === 'dark' ? 'white' : '',
        backgroundColor:
          muiTheme.palette.mode === 'dark' ? darkBackground : lightBackground,
        borderRadius: '10px',
        '& .ql-container.ql-snow, & .ql-toolbar.ql-snow ': {
          border: '0px',
        },
        '& .ql-container': {
          height: '75px',
        },
        '& .ql-editor.ql-blank::before': {
          fontStyle: 'normal',
          fontSize: '16px',
          opacity: 0.6,
          color: muiTheme.palette.mode === 'dark' ? 'white' : '',
        },
        '& .ql-tooltip': {
          transform: 'translateX(25%) !important',
        },
      }}
    >
      <ReactQuill
        ref={editorRef as any}
        theme="snow"
        value={value}
        onChange={setValue}
        placeholder="Add a public comment."
        modules={{
          toolbar: {
            container: '#comments-custom-toolbar',
          },
        }}
      />

      <Divider sx={{ opacity: 0.5, margin: '8px 0' }} />
      <CustomToolbar
        editorRef={editorRef as RefObject<ReactQuill>}
        setEmojiIsOpen={setEmojiIsOpen}
      />

      <Divider sx={{ opacity: 0.5, margin: '8px 0' }} />

      <Box
        sx={{ display: 'flex', justifyContent: 'center', paddingBottom: '8px' }}
      >
        <Button
          sx={{
            width: '90%',
            background: '#FE770E',
            '&:hover': {
              background: '#e26a0d',
            },
          }}
        >
          Comment
        </Button>
      </Box>

      {emojisOpen && (
        <>
          <Divider sx={{ opacity: 0.5, marginBottom: '8px' }} />

          <Box
            sx={{
              display: 'flex',
              justifyContent: 'center',
              '& aside': {
                background: 'transparent',
                border: 'none',
              },
              '& h2': {
                background: 'transparent',
              },
            }}
          >
            <EmojiPicker
              searchDisabled={true}
              skinTonesDisabled={true}
              previewConfig={{
                showPreview: false,
              }}
              onEmojiClick={(emoji: EmojiClickData) => {
                editorRef.current?.editor?.insertText(
                  value.length,
                  emoji.emoji
                );
              }}
            />
          </Box>
        </>
      )}
    </Box>
  );
}

function CustomToolbar({
  editorRef,
  setEmojiIsOpen,
}: {
  editorRef: RefObject<ReactQuill>;
  setEmojiIsOpen: Dispatch<SetStateAction<boolean>>;
}) {
  const [imageObjectUrls, setImageObjectUrls] = useState<Array<string>>([]);
  const imageInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    return () => {
      for (const imageObjectUrl of imageObjectUrls) {
        URL.revokeObjectURL(imageObjectUrl);
      }
    };
  }, [imageObjectUrls]);

  const onFormatIconClick = (
    format: 'bold' | 'italic' | 'blockquote' | 'link'
  ) => {
    const editor = editorRef.current?.editor;
    if (!editor) return;

    const { index, length } = editor.getSelection(true);
    const isFormatted = editor.getFormat(index, length)[format];

    if (length === 0) {
      editor.format(format, !isFormatted);
    } else {
      editor.formatText(index, length, format, !isFormatted);
    }
  };

  const onBoldIconClick = () => onFormatIconClick('bold');
  const onItalicIconClick = () => onFormatIconClick('italic');
  const onQuoteIconClick = () => onFormatIconClick('blockquote');
  const onLinkIconClick = () => onFormatIconClick('link');

  const onFileUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const editor = editorRef.current?.editor;
    const file = e.target.files?.[0];

    if (!file || !editor) return;

    const imageObjectUrl = URL.createObjectURL(file);
    setImageObjectUrls((prevState) => [...prevState, imageObjectUrl]);

    editor.insertEmbed(
      (editorRef.current?.value?.length as number) || 0,
      'image',
      imageObjectUrl
    );
  };

  return (
    <>
      <input
        ref={imageInputRef}
        type="file"
        style={{ display: 'none' }}
        onChange={onFileUpload}
      />

      <Box id="comments-custom-toolbar">
        <Stack direction="row" sx={{ justifyContent: 'space-around' }}>
          <HappyFaceIcon
            onClick={() => setEmojiIsOpen((prevState) => !prevState)}
            sx={{ cursor: 'pointer' }}
          />
          <ImageIcon
            onClick={() => imageInputRef.current?.click()}
            sx={{ cursor: 'pointer' }}
          />
          <InsertLinkIcon
            onClick={onLinkIconClick}
            sx={{ cursor: 'pointer' }}
          />
          <FormatBoldIcon
            onClick={onBoldIconClick}
            sx={{ cursor: 'pointer' }}
          />
          <FormatItalicIcon
            onClick={onItalicIconClick}
            sx={{ cursor: 'pointer' }}
          />
          <FormatQuoteIcon
            onClick={onQuoteIconClick}
            sx={{ cursor: 'pointer' }}
          />
        </Stack>
      </Box>
    </>
  );
}
