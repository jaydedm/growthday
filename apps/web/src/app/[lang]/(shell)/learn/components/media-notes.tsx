import compact from 'lodash-es/compact';
import { useQuery } from '@tanstack/react-query';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
// import { NoteEditor } from './note-editor';
// import { GetEntityParentItem } from '../types';
import {
  Note,
  EntityType,
  // SearchableNoteSortableFields,
  // SearchableSortDirection,
} from '@/__generated__/API';
// import { createQueryKey } from '@/utils/create-query-key';
import { useGraphqlClient } from '@/utils/amplify-utils-client';
// import {
//   ListAllNotes,
//   ListAllNotesQueryVariables,
// } from '../../notes/graphql/list-all-notes.generated';

export type MediaNotesProps = {
  entityId: string;
  entityType: EntityType;
  parentReferenceId?: string;
  parentEntity?: any; // GetEntityParentItem;
};

export default function MediaNotes({
  entityId,
  entityType,
  parentReferenceId,
}: MediaNotesProps) {
  const variables: any /* ListAllNotesQueryVariables */ = {
    limit: 20,
    filter: {
      _deleted: {
        ne: true,
      },
      parentReferenceId: { eq: entityId },
    },
    // sort: [
    //   {
    //     field: SearchableNoteSortableFields.EntityPosition,
    //     direction: SearchableSortDirection.Asc,
    //   },
    //   {
    //     field: SearchableNoteSortableFields.Pinned,
    //     direction: SearchableSortDirection.Desc,
    //   },
    // ],
  };
  // const query = ListAllNotes;
  // const queryKey = createQueryKey(ListAllNotes, variables);
  // const graphqlClient = useGraphqlClient();

  // const { data: notes } = useQuery({
  //   queryKey,
  //   queryFn: async () => {
  //     const response = await graphqlClient.graphql({
  //       query,
  //       variables,
  //     });
  //     if (response.errors?.length) {
  //       throw response.errors;
  //     }
  //     return response.data;
  //   },
  //   select: (data) => compact(data.notes?.items),
  // });

  return (
    <Box sx={{ p: 3 }}>
      {/* <NoteEditor
        entityId={entityId}
        entityType={entityType}
        parentReferenceId={parentReferenceId || entityId}
      /> */}
      <Stack direction="column" spacing={1}>
        {/* {notes?.map((note) => (
          <NoteEditor
            note={note as any}
            key={note.id}
            entityId={entityId}
            entityType={entityType}
            parentReferenceId={parentReferenceId || entityId}
            mode="view"
          />
        ))} */}
      </Stack>
    </Box>
  );
}
