'use client';

import Box from '@mui/material/Box';
import Divider from '@mui/material/Divider';
import Typography from '@mui/material/Typography';
import Stack from '@mui/material/Stack';
import HappyFaceIcon from '@mui/icons-material/SentimentSatisfiedAlt';
import ImageIcon from '@mui/icons-material/Image';
import InsertLinkIcon from '@mui/icons-material/InsertLink';
import FormatBoldIcon from '@mui/icons-material/FormatBold';
import FormatItalicIcon from '@mui/icons-material/FormatItalic';
import FormatQuoteIcon from '@mui/icons-material/FormatQuote';
import IconButton from '@mui/material/IconButton';
import { authStore } from '@/stores/auth-store';
import { useTheme } from '@mui/material';
import EmojiPicker, { EmojiClickData } from 'emoji-picker-react';
import {
  useRef,
  useState,
  RefObject,
  Dispatch,
  SetStateAction,
  useEffect,
  ChangeEvent,
} from 'react';
import ReactQuill from 'react-quill';
import sanitizeHtml from 'sanitize-html';
// import { useCreateMediaCommentMutation } from '../api/comments/create';
import { Trans } from '@lingui/macro';
import { useLingui } from '@lingui/react';
import LoadingButton from '@mui/lab/LoadingButton';

export function CommentsEditor({
  mediaId,
  commentContent,
  mode,
  onCancelHandler,
  onSubmitHandler,
  onSubmitLoading,
}: {
  mediaId: string;
  mode: 'CREATE' | 'REPLY' | 'EDIT';
  commentContent?: string; // for edit mode
  onCancelHandler?: () => void;
  onSubmitHandler?: (comment: string) => void;
  onSubmitLoading?: boolean;
}) {
  const { i18n } = useLingui();
  const editorRef = useRef<ReactQuill>();
  const [value, setValue] = useState(commentContent ?? '');
  const [emojisOpen, setEmojiIsOpen] = useState(false);
  const muiTheme = useTheme();
  // const {
  //   isPending: commentIsCreating,
  //   mutateAsync: createMediaCommentMutation,
  // } = useCreateMediaCommentMutation(mediaId);

  // const submitComment = async () => {
  //   const sanitizedHtmlComment = sanitizeHtml(value);
  //   await createMediaCommentMutation({
  //     mediaId,
  //     content: sanitizedHtmlComment,
  //     authorID: authStore.get.user()?.userId,
  //     commentAuthorId: authStore.get.user()?.userId,
  //   });
  //   setValue('');
  // };

  const cancelStyle = {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    width: '50%',
    fontSize: '0.75rem',
    fontWeight: '500',
    cursor: 'pointer',
  };

  console.log({ muiTheme });

  return (
    <Box
      sx={{
        position: 'relative',
        display: 'block',
        color: muiTheme.palette.text.primary,
        backgroundColor: muiTheme.palette.background.default,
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
          color: muiTheme.palette.text.primary,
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
        placeholder={i18n.t('media-comment.editor-placeholder')}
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

      {mode === 'CREATE' && (
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'center',
            paddingBottom: '8px',
          }}
        >
          {/* <OrangeButton loading={commentIsCreating} onClick={submitComment}>
            <Trans id="media-comment.comment">Comment</Trans>
          </OrangeButton> */}
        </Box>
      )}

      {mode === 'REPLY' && (
        <Box sx={{ display: 'flex', padding: '8px 16px' }}>
          <Typography sx={cancelStyle} onClick={() => onCancelHandler?.()}>
            <Trans id="media-comment.cancel">Cancel</Trans>
          </Typography>
          <OrangeButton
            loading={onSubmitLoading}
            onClick={() => onSubmitHandler?.(value)}
          >
            <Trans id="media-comment.reply">Reply</Trans>
          </OrangeButton>
        </Box>
      )}

      {mode === 'EDIT' && (
        <Box sx={{ display: 'flex', padding: '8px 16px' }}>
          <Typography sx={cancelStyle} onClick={() => onCancelHandler?.()}>
            <Trans id="media-comment.cancel">Cancel</Trans>
          </Typography>
          <OrangeButton
            loading={onSubmitLoading}
            onClick={() => onSubmitHandler?.(value)}
          >
            <Trans id="media-comment.edit">Edit</Trans>
          </OrangeButton>
        </Box>
      )}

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
          <IconButton
            aria-label="Emoji picker"
            onClick={() => setEmojiIsOpen((prevState) => !prevState)}
          >
            <HappyFaceIcon />
          </IconButton>
          <IconButton
            aria-label="Upload image"
            onClick={() => imageInputRef.current?.click()}
          >
            <ImageIcon />
          </IconButton>
          <IconButton
            aria-label="Make text into link"
            onClick={onLinkIconClick}
          >
            <InsertLinkIcon />
          </IconButton>
          <IconButton aria-label="Make text bold" onClick={onBoldIconClick}>
            <FormatBoldIcon />
          </IconButton>
          <IconButton aria-label="Make text italic" onClick={onItalicIconClick}>
            <FormatItalicIcon />
          </IconButton>
          <IconButton
            aria-label="Insert block quote"
            onClick={onQuoteIconClick}
          >
            <FormatQuoteIcon />
          </IconButton>
        </Stack>
      </Box>
    </>
  );
}

const OrangeButton = ({
  children,
  onClick,
  loading = false,
}: React.PropsWithChildren & { loading?: boolean; onClick: () => void }) => {
  const muiTheme = useTheme();

  return (
    <LoadingButton
      loading={loading}
      sx={{
        width: '90%',
        fontWeight: '600',
        background: muiTheme.palette.secondary.main,
        '&:hover': {
          background: muiTheme.palette.secondary.dark,
        },
      }}
      onClick={onClick}
    >
      {children}
    </LoadingButton>
  );
};
