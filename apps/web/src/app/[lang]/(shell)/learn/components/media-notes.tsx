import { v4 } from 'uuid';
import { generateClient } from 'aws-amplify/api';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import { GetMediaItem } from '../types';
import { NoteEditor } from './note-editor';
import { ListNotes } from '../graphql/list-notes.generated';
import { useQuery } from '@tanstack/react-query';
import { Note } from '@/API';


export type MediaNotesProps = {
  media: GetMediaItem;
};

export default function MediaNotes({ media }: MediaNotesProps) {
  const client = generateClient();

  const {
    data: notes
  } = useQuery({
    queryKey: ['notes'],
    queryFn: async () => {
      const response = await client.graphql({
        query: ListNotes,
        variables: { mediaId: media.id }
      });
      const notes = response?.data.listNotes?.items;
      if (!notes) return [];
      return notes;
    },
  });

  const noteList = notes ? notes
    .sort((a, b) => {
      if (a!.mediaTime! < b!.mediaTime!) return -1;
      if (a!.mediaTime! > b!.mediaTime!) return 1;
      return 0;
    })
    .map((note, idx) => {
      return (
        <NoteEditor
          key={v4()}
          media={media}
          note={note as Note}
          mode="view"
        />
      );
    }) : null;

  return (
    <Box sx={{ p: 3 }}>
      <NoteEditor media={media} />
      <Stack direction="column" spacing={1}>
        {noteList}
      </Stack>
    </Box>
  );
}
