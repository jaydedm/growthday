// import { useListNoteQuery } from '@/app/[lang]/(shell)/learn/api/notes';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import { GetMediaItem } from '../types';
import { NoteEditor } from './note-editor';

export type MediaNotesProps = {
  media: GetMediaItem;
};

export default function MediaNotes({ media }: MediaNotesProps) {
  // const { data: notes } = useListNoteQuery(media.id);

  // const noteList = notes
  //   ? notes.map((note, idx) => {
  //       return (
  //         <NoteEditor key={note.id} media={media} note={note} mode="view" />
  //       );
  //     })
  //   : null;

  return (
    <Box sx={{ p: 3 }}>
      <NoteEditor media={media} />
      <Stack direction="column" spacing={1}>
        {/* {noteList} */}
      </Stack>
    </Box>
  );
}
