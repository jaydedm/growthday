'use client';

import Image from 'next/image';
import { useState, ChangeEvent } from 'react';
import { InfiniteLoader } from '@/components/infinite-loader';
import { Loading } from '@/components/loading';
import { useTheme } from '@mui/material/styles';
import useMediaQuery from '@mui/material/useMediaQuery';
import Box from '@mui/material/Box';
import Checkbox from '@mui/material/Checkbox';
import Button from '@mui/material/Button';
import Divider from '@mui/material/Divider';
import FormControlLabel from '@mui/material/FormControlLabel';
import FormGroup from '@mui/material/FormGroup';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { useLingui } from '@lingui/react';
import { Trans } from '@lingui/macro';
import { EntityType } from '@/__generated__/API';
import { NoteListItem } from './note-list-item';
import { NoteListItemMobile } from './note-list-item-mobile';
import { useListNotes } from '../api/list';
import { NoteItem } from '../types';
import noteLogo from './note-logo.svg';
import noSearchResults from './no-search-results.svg';

export default function NoteList() {
  const { i18n } = useLingui();
  const [query, setQuery] = useState('');
  const [entityTypeFilter, setEntityTypeFilter] = useState<EntityType | null>(
    null
  );
  const [pinnedFilter, setPinnedFilter] = useState(false);
  const [selectedNote, setSelectedNote] = useState<NoteItem | null>(null);
  const theme = useTheme();
  const isSmallScreen = useMediaQuery(theme.breakpoints.down('sm'));
  const isMediumOrLargerScreen = useMediaQuery(theme.breakpoints.up('md'));

  const {
    data: notesData,
    isLoading,
    hasNextPage,
    fetchNextPage,
    isFetchingNextPage
  } = useListNotes({
    query,
    entityType: entityTypeFilter ? entityTypeFilter : undefined
  });

  const notes = (notesData ?? []).filter((note) =>
    pinnedFilter ? note.pinned === true : true
  );

  const noteListItems = notes.map((note: NoteItem, idx: number) => {
    return note.content.length > 0 ? (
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
    ) : null;
  });

  return (
    <Box sx={{ p: 3 }}>
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'row',
          justifyContent: 'space-between'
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

      <Box
        sx={{
          display: 'flex',
          flexDirection: 'row',
          justifyContent: 'space-between'
        }}
      >
        <Stack direction="row" spacing={1} sx={{ mt: 2 }}>
          <Button
            data-testid="notes-filter-by-all-button"
            id="notes-filter-by-all-button"
            disableElevation
            variant="filter"
            className={!entityTypeFilter ? 'Mui-selected' : ''}
            onClick={() => {
              analytics.track('Click', {
                element_id: 'notes-filter-by-all-button',
                type: 'BUTTON'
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
            variant="filter"
            className={
              entityTypeFilter === EntityType.DAILYFIRE ? 'Mui-selected' : ''
            }
            onClick={() => {
              analytics.track('Click', {
                element_id: 'notes-filter-by-daily-fire-button',
                type: 'BUTTON'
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
            variant="filter"
            className={
              entityTypeFilter === EntityType.COURSE_LESSON
                ? 'Mui-selected'
                : ''
            }
            onClick={() => {
              analytics.track('Click', {
                element_id: 'notes-filter-by-courses-button',
                type: 'BUTTON'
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
            variant="filter"
            className={
              entityTypeFilter === EntityType.REPLAY ? 'Mui-selected' : ''
            }
            onClick={() => {
              analytics.track('Click', {
                element_id: 'notes-filter-by-event-button',
                type: 'BUTTON'
              });
              setEntityTypeFilter(EntityType.REPLAY);
            }}
          >
            {i18n.t('notes.events')}
          </Button>
        </Stack>
        <Box sx={{ mt: 2 }}>
          <FormGroup>
            <FormControlLabel
              label={
                <Typography sx={{ fontSize: '14px' }}>
                  {i18n.t('notes.pinned')}
                </Typography>
              }
              control={
                <Checkbox
                  data-testid="notes-filter-by-pinned-checkbox"
                  id="notes-filter-by-pinned-checkbox"
                  checked={pinnedFilter}
                  onChange={(event: ChangeEvent<HTMLInputElement>) => {
                    analytics.track('Click', {
                      element_id: 'notes-filter-by-pinned-checkbox',
                      type: 'CHECKBOX',
                      checked: event.target.checked
                    });
                    setPinnedFilter(event.target.checked);
                  }}
                  inputProps={{ 'aria-label': i18n.t('notes.pinned') }}
                />
              }
            />
          </FormGroup>
        </Box>
      </Box>
      <Paper sx={{ mt: 2 }}>
        {!isLoading && query.length === 0 && notes.length === 0 && (
          <Box
            sx={{
              height: '360px',
              width: '100%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
          >
            <Box
              sx={{
                width: '100%',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center'
              }}
            >
              <Image
                src={noteLogo}
                width={180}
                height={180}
                alt={'Notes Icon'}
                style={{ width: '180px', height: 'auto' }}
              />
              <Typography align="center" sx={{ mt: 1 }}>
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
            }}
          >
            <Box
              sx={{
                width: '100%',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center'
              }}
            >
              <Image
                src={noSearchResults}
                width={180}
                height={180}
                alt={'Notes Icon'}
                style={{ width: '180px', height: 'auto' }}
              />
              <Typography align="center" sx={{ mt: 1 }}>
                <Trans id="notes.no-results">
                  No search results for <strong>&quot;{query}&quot;</strong>
                </Trans>
              </Typography>
            </Box>
          </Box>
        )}
        {noteListItems}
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
