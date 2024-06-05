'use client';

import { useState } from 'react';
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
  EntityType
} from '@/__generated__/API';
import { NoteListItem } from './note-list-item';
import { useListNotes } from '../api/list';
import { NoteItem } from '../types';

export default function NoteList() {
  const { i18n } = useLingui();
  const [query, setQuery] = useState('');
  const [entityTypeFilter, setEntityTypeFilter] = useState<EntityType | null>(null);
  const [pinnedFilter, setPinnedFilter] = useState(false);
  const [selectedNote, setSelectedNote] = useState<NoteItem | null>(null);

  const { data: notesData, isLoading, hasNextPage, fetchNextPage, isFetchingNextPage } = useListNotes({
    query,
    entityType: entityTypeFilter ? entityTypeFilter : undefined
  });

  const notes = (notesData ?? []).filter((note) =>
    pinnedFilter ? note.pinned === true : true
  );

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
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
          }}
          sx={{ height: '10px !important' }}
        />
      </Box>
      <Stack direction="row" spacing={1} sx={{ mt: 2 }}>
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
      <Stack direction="column" sx={{ mt: 2 }} spacing={2}>
        {!isLoading && notes.length === 0 && (
          <Trans id="notes.no-notes">You currently have no notes.</Trans>
        )}
        {notes.map((note: NoteItem) => {
          return (
            <NoteListItem
              onClick={() => {
                setSelectedNote(note);
              }}
              key={note.id}
              note={note}
              selected={note.id === selectedNote?.id}
            />
          );
        })}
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
      </Stack>
    </Box>
  );
}
