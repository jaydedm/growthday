import { useListNoteQuery } from '../api/notes';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import { NoteEditor } from './note-editor';
import { GetEntityParentItem } from '../types';
import { EntityType } from '@/API';

export type MediaNotesProps = {
  entityId: string;
  entityType: EntityType;
  parentReferenceId?: string;
  parentEntity?: GetEntityParentItem;
};

export default function MediaNotes({
  entityId,
  entityType,
  parentReferenceId,
}: MediaNotesProps) {
  const { data: notes } = useListNoteQuery(entityId, parentReferenceId);

  return (
    <Box sx={{ p: 3 }}>
      <NoteEditor
        entityId={entityId}
        entityType={entityType}
        parentReferenceId={parentReferenceId}
      />
      <Stack direction="column" spacing={1}>
        {notes?.map((note) => (
          <NoteEditor
            note={note}
            key={note.id}
            entityId={entityId}
            entityType={entityType}
            parentReferenceId={parentReferenceId}
            mode="view"
          />
        ))}
      </Stack>
    </Box>
  );
}
