'use client';

import { useState } from 'react';
import {
  useInfiniteQuery
} from '@tanstack/react-query';
import { useGraphqlClient } from '@/utils/amplify-utils-client';
import { createQueryKey } from '@/utils/create-query-key';
import { compact } from '@/utils/compact';
import { InfiniteLoader } from '@/components/infinite-loader';
import { Loading } from '@/components/loading';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { useLingui } from '@lingui/react';
import { Trans } from '@lingui/macro';
import {
  ListAllNotes,
  ListAllNotesQueryVariables
} from '../graphql/list-all-notes.generated';
import {
  EntityType,
  Note,
  SearchableNoteSortableFields,
  SearchableSortDirection
} from '@/API';
import { NoteListItem } from './note-list-item';

export default function NoteList() {
  const { i18n } = useLingui();
  const [searchTerm, setSearchTerm] = useState('');
  const [entityTypeFilter, setEntityTypeFilter] = useState<EntityType | null>(null);
  const [pinnedFilter, setPinnedFilter] = useState(false);
  const graphqlClient = useGraphqlClient();
  let variables: ListAllNotesQueryVariables = {
    limit: 20,
    filter: {
      _deleted: {
        ne: true
      }
    },
    sort: [
      {
        field: SearchableNoteSortableFields.CreatedAt,
        direction: SearchableSortDirection.Desc
      },
      {
        field: SearchableNoteSortableFields.Pinned,
        direction: SearchableSortDirection.Desc
      },
    ]
  };
  if (searchTerm) variables.filter!.content = { matchPhrase: searchTerm };
  if (entityTypeFilter) variables.filter!.entityType = { eq: entityTypeFilter };

  const queryKey = createQueryKey(ListAllNotes, variables);

  const { data, isLoading, isFetchingNextPage, hasNextPage, fetchNextPage } = useInfiniteQuery({
    queryKey,
    queryFn: async ({ pageParam }) => {
      const response = (await graphqlClient.graphql({
        query: ListAllNotes,
        variables: { ...variables, nextToken: pageParam }
      }));
      if (response.errors?.length) {
        throw response.errors;
      }
      return response.data;
    },
    initialPageParam: undefined,
    getNextPageParam: (lastPage) => (lastPage as any)?.notes.nextToken,
    select: (infiniteData) => {
      return compact(
        infiniteData.pages
          .map((page) => page?.notes?.items ?? [])
          .flat(1)
          .flat(1)
      )
    },
  });

  const notesData = (pinnedFilter ? (data ?? []).filter(note => note.pinned === true) : (data ?? []));
  //   .sort((a, b) => (String(b!.pinned) || "false").localeCompare(String(a!.pinned) || "false"));

  return (
    <Box sx={{ p: 3 }}>
      <Box sx={{ display: 'flex', flexDirection: 'row', justifyContent: 'space-between' }} >
        <Typography data-testid="notes-title" variant="h5" component="h1">
          <Trans id="notes.title">
            Notes
          </Trans>
        </Typography>
        <TextField
          id="notes-search"
          label={i18n.t('notes.search-label')}
          variant="outlined"
          size="small"
          value={searchTerm}
          onChange={(e) => {
            setSearchTerm(e.target.value);
          }}
        />
      </Box>
      <Stack direction="row" spacing={1}>
        <Button
          disableElevation
          variant="contained"
          color={!entityTypeFilter ? 'primary' : 'inherit'}
          onClick={() => setEntityTypeFilter(null)}
        >
          {i18n.t('notes.all')}
        </Button>
        <Button
          disableElevation
          variant="contained"
          color={entityTypeFilter === EntityType.Dailyfire ? 'primary' : 'inherit'}
          onClick={() => setEntityTypeFilter(EntityType.Dailyfire)}
        >
          {i18n.t('notes.daily-fire')}
        </Button>
        <Button
          disableElevation
          variant="contained"
          color={entityTypeFilter === EntityType.CourseLesson ? 'primary' : 'inherit'}
          onClick={() => setEntityTypeFilter(EntityType.CourseLesson)}
        >
          {i18n.t('notes.courses')}
        </Button>
        <Button
          disableElevation
          variant="contained"
          color={entityTypeFilter === EntityType.Replay ? 'primary' : 'inherit'}
          onClick={() => setEntityTypeFilter(EntityType.Replay)}
        >
          {i18n.t('notes.events')}
        </Button>
        <Button
          disableElevation
          variant="contained"
          color={pinnedFilter ? 'primary' : 'inherit'}
          onClick={() => setPinnedFilter((prev) => !prev)}
        >
          {i18n.t('notes.pinned')}
        </Button>
      </Stack>
      <Box sx={{ mt: 2 }}>
        {notesData
          // .sort((a, b) => (String(b!.pinned) || "false").localeCompare(String(a!.pinned) || "false"))
          .map((note, idx) => {
            return (
              <NoteListItem key={note.id} queryKey={queryKey} note={note as Note} />
            )
          })
        }
        {!pinnedFilter && (
          <InfiniteLoader
            py={8}
            hasMore={hasNextPage}
            loadMore={fetchNextPage}
            isLoading={isLoading || isFetchingNextPage}
          >
            <Loading />
          </InfiniteLoader>
        )}

      </Box>
    </Box>
  )
}
