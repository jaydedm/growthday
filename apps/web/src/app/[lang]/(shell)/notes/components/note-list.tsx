'use client';

import Image from 'next/image';
import { useState, useEffect } from 'react';
import { InfiniteLoader } from '@/components/infinite-loader';
import { Loading } from '@/components/loading';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Divider from '@mui/material/Divider';
import Paper from '@mui/material/Paper';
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
import noteLogo from './note-logo.svg';
import noSearchResults from './no-search-results.svg';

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
      <Paper sx={{ mt: 2 }}>
        {!isLoading && query.length === 0 && notes.length === 0 && (
          <Box
            sx={{
              height: '360px',
              width: '100%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}>
            <Box
              sx={{
                width: '100%',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center'
              }}>
              <Image
                src={noteLogo}
                width={180}
                height={180}
                alt={'Notes Icon'}
                style={{ width: '180px', height: 'auto' }}
              />
              <Typography align='center' sx={{ mt: 1 }}>
                <Trans id="notes.no-notes">You currently have no notes.</Trans>
              </Typography>
            </Box>
          </Box>
        )}
        {!isLoading && query.length > 0 && notes.length === 0 && (
          <Box
            sx={{
              height: '360px',
              width: '100%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}>
            <Box
              sx={{
                width: '100%',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center'
              }}>
              <Image
                src={noSearchResults}
                width={180}
                height={180}
                alt={'Notes Icon'}
                style={{ width: '180px', height: 'auto' }}
              />
              <Typography align='center' sx={{ mt: 1 }}>
              <Trans id="notes.no-results">No search results for <strong>&quot;{query}&quot;</strong></Trans>
              </Typography>
            </Box>
          </Box>
        )}
        {notes.map((note: NoteItem, idx: number) => {
          return (
            <>
              <NoteListItem
                onClick={() => {
                  setSelectedNote(note);
                }}
                key={note.id}
                note={note}
                selected={note.id === selectedNote?.id}
              />
              {idx < notes.length && <Divider />}
            </>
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

      </Paper>
    </Box>
  );
}
