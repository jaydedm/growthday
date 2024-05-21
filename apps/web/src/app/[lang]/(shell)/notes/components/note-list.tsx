'use client';

import { useState } from 'react';
import { useInfiniteQuery } from '@tanstack/react-query';
import { useGraphqlClient } from '@/utils/amplify-utils-client';
import { createQueryKey } from '@/utils/create-query-key';
import compact from 'lodash-es/compact';
import { InfiniteLoader } from '@/components/infinite-loader';
import { Loading } from '@/components/loading';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { useLingui } from '@lingui/react';
import { Trans } from '@lingui/macro';
// import {
//   ListAllNotes,
//   ListAllNotesQueryVariables,
// } from '../graphql/list-all-notes.generated';
import {
  EntityType,
  Note,
  // SearchableNoteSortableFields,
  // SearchableSortDirection,
} from '@/__generated__/API';
import { NoteListItem } from './note-list-item';

export default function NoteList() {
  const { i18n } = useLingui();
  const [searchTerm, setSearchTerm] = useState('');
  const [entityTypeFilter, setEntityTypeFilter] = useState<EntityType | null>(
    null
  );
  const [pinnedFilter, setPinnedFilter] = useState(false);
  const graphqlClient = useGraphqlClient();
  let variables: any /* ListAllNotesQueryVariables */ = {
    limit: 20,
    filter: {
      _deleted: {
        ne: true,
      },
    },
    // sort: [
    //   {
    //     field: SearchableNoteSortableFields.CreatedAt,
    //     direction: SearchableSortDirection.Desc,
    //   },
    //   {
    //     field: SearchableNoteSortableFields.Pinned,
    //     direction: SearchableSortDirection.Desc,
    //   },
    // ],
  };
  if (searchTerm) variables.filter!.content = { matchPhrase: searchTerm };
  if (entityTypeFilter) variables.filter!.entityType = { eq: entityTypeFilter };

  // const queryKey = createQueryKey(ListAllNotes, variables);

  // const { data, isLoading, isFetchingNextPage, hasNextPage, fetchNextPage } =
  //   useInfiniteQuery({
  //     queryKey,
  //     queryFn: async ({ pageParam }) => {
  //       const response = await graphqlClient.graphql({
  //         query: ListAllNotes,
  //         variables: { ...variables, nextToken: pageParam },
  //       });
  //       if (response.errors?.length) {
  //         throw response.errors;
  //       }
  //       return response.data;
  //     },
  //     initialPageParam: undefined,
  //     getNextPageParam: (lastPage) => (lastPage as any)?.notes.nextToken,
  //     select: (infiniteData) =>
  //       compact(infiniteData.pages.flatMap((page) => page?.notes?.items ?? [])),
  //   });

  // const notesData = (data ?? []).filter((note) =>
  //   pinnedFilter ? note.pinned === true : true
  // );

  return (
    <Box sx={{ p: 3 }}>
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'row',
          justifyContent: 'space-between',
        }}
      >
        <Typography data-testid="notes-title" variant="h5" component="h1">
          <Trans id="notes.title">Notes</Trans>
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
      <Stack direction="row" spacing={1} sx={{ mt: 1 }}>
        <Button
          data-testid="notes-filter-by-all-button"
          id="notes-filter-by-all-button"
          disableElevation
          variant="contained"
          color={!entityTypeFilter ? 'primary' : 'inherit'}
          onClick={() => {
            analytics.track('Click', {
              element_id: 'notes-filter-by-all-button',
              type: 'BUTTON',
            });
            setEntityTypeFilter(null);
          }}
        >
          {i18n.t('notes.all')}
        </Button>
        <Button
          data-testid="notes-filter-by-daily-fire-button"
          id="notes-filter-by-daily-fire-button"
          disableElevation
          variant="contained"
          color={
            entityTypeFilter === EntityType.DAILYFIRE ? 'primary' : 'inherit'
          }
          onClick={() => {
            analytics.track('Click', {
              element_id: 'notes-filter-by-daily-fire-button',
              type: 'BUTTON',
            });
            setEntityTypeFilter(EntityType.DAILYFIRE);
          }}
        >
          {i18n.t('notes.daily-fire')}
        </Button>
        <Button
          data-testid="notes-filter-by-courses-button"
          id="notes-filter-by-courses-button"
          disableElevation
          variant="contained"
          color={
            entityTypeFilter === EntityType.COURSE_LESSON
              ? 'primary'
              : 'inherit'
          }
          onClick={() => {
            analytics.track('Click', {
              element_id: 'notes-filter-by-courses-button',
              type: 'BUTTON',
            });
            setEntityTypeFilter(EntityType.COURSE_LESSON);
          }}
        >
          {i18n.t('notes.courses')}
        </Button>
        <Button
          data-testid="notes-filter-by-event-button"
          id="notes-filter-by-event-button"
          disableElevation
          variant="contained"
          color={entityTypeFilter === EntityType.REPLAY ? 'primary' : 'inherit'}
          onClick={() => {
            analytics.track('Click', {
              element_id: 'notes-filter-by-event-button',
              type: 'BUTTON',
            });
            setEntityTypeFilter(EntityType.REPLAY);
          }}
        >
          {i18n.t('notes.events')}
        </Button>
        <Button
          data-testid="notes-filter-by-pinned-button"
          id="notes-filter-by-pinned-button"
          disableElevation
          variant="contained"
          color={pinnedFilter ? 'primary' : 'inherit'}
          onClick={() => {
            analytics.track('Click', {
              element_id: 'notes-filter-by-pinned-button',
              type: 'BUTTON',
            });
            setPinnedFilter((prev) => !prev);
          }}
        >
          {i18n.t('notes.pinned')}
        </Button>
      </Stack>
      <Box sx={{ mt: 2 }}>
        {/* {!isLoading && notesData.length === 0 && (
          <Trans id="notes.no-notes">You currently have no notes.</Trans>
        )} */}
        {/* {notesData.map((note: any, idx: number) => {
          return (
            <NoteListItem
              key={note.id}
              queryKey={queryKey}
              note={note as Note}
            />
          );
        })} */}
        {/* {!pinnedFilter && (
          <InfiniteLoader
            py={8}
            hasMore={hasNextPage}
            loadMore={fetchNextPage}
            isLoading={isLoading || isFetchingNextPage}
          >
            <Loading />
          </InfiniteLoader>
        )} */}
      </Box>
    </Box>
  );
}
