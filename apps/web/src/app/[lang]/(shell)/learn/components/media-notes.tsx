import { useState, useEffect } from 'react';
import { generateClient } from 'aws-amplify/api';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import { GetMediaItem, ListNotesData } from '../types';
import { NoteEditor } from './note-editor';
import { ListNotes } from '../graphql/list-notes.generated';

export type MediaNotesProps = {
  media: GetMediaItem;
};

export default function MediaNotes({ media }: MediaNotesProps) {
  const [notes, setNotes] = useState<ListNotesData>([]);
  const client = generateClient();

  const getNotes = async () => {
    try {
      const { data } = await client.graphql({ query: ListNotes, variables: { mediaId: media.id } });
      return data.listNotes?.items ?? [];
    } catch (e) {
      console.log(e);
      return [];
    }
  }

  const syncNotes = async () => {
    const updatedNotes = await getNotes();
    setNotes(updatedNotes);
  }

  useEffect(() => {
    syncNotes();
  }, []);

  const noteList = notes
    .sort((a, b) => {
      if (a!.mediaTime! < b!.mediaTime!) return -1;
      if (a!.mediaTime! > b!.mediaTime!) return 1;
      return 0;
    })
    .map((note, idx) => {
      return (
        <NoteEditor
          key={`note-${idx}`}
          media={media}
          note={note}
          mode="view"
          sync={syncNotes}
        />
      );
    });

  return (
    <Box sx={{ p: 3 }}>
      <NoteEditor media={media} sync={syncNotes} />
      <Stack direction="column" sx={{ mt: 3 }} spacing={1}>
        {noteList}
      </Stack>
    </Box>
  );
}
