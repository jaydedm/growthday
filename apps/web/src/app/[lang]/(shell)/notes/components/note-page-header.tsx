'use client';

import { ChangeEvent, useRef, KeyboardEvent } from 'react';
import { useLingui } from '@lingui/react';
import { Trans } from '@lingui/macro';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Checkbox from '@mui/material/Checkbox';
import InputAdornment from '@mui/material/InputAdornment';
import FormControlLabel from '@mui/material/FormControlLabel';
import FormGroup from '@mui/material/FormGroup';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { SearchOutlined } from '@mui/icons-material';
import { searchStore } from '@/stores/search-store';
import { noteStore } from '@/stores/note-store';
import { EntityType } from '@/__generated__/API';
import { StyledTextField } from '@/components/search-input';
import { SearchInput } from '@/components/search-input';

export function NotePageHeader() {
  const searchRef = useRef<HTMLInputElement>(null);
  const query = searchStore.use.query();
  const filter = noteStore.use.filter();
  const pinned = noteStore.use.pinned();
  const selected = noteStore.use.selected();
  const { i18n } = useLingui();

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (selected) {
      noteStore.set.selected(undefined);
    }
    const value = (searchRef.current?.value ?? '').trim();
    if (e.key === 'Enter') {
      e.preventDefault();
      searchStore.set.query(value);
    }
  };

  const handleInput = () => {
    const value = (searchRef.current?.value ?? '').trim();
    if (!value) {
      searchStore.set.query('');
    }
  };

  return (
    <>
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

        <SearchInput
          ref={searchRef}
          defaultValue={query}
          placeholder={i18n.t({
            id: 'notes.search-label',
            message: 'Search Notes'
          })}
          onKeyDown={handleKeyDown}
          onInput={handleInput}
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
            className={filter === undefined ? 'Mui-selected' : ''}
            onClick={() => {
              analytics.track('Click', {
                element_id: 'notes-filter-by-all-button',
                type: 'BUTTON'
              });
              noteStore.set.filter(undefined);
            }}
          >
            {i18n.t('notes.all')}
          </Button>
          <Button
            data-testid="notes-filter-by-daily-fire-button"
            id="notes-filter-by-daily-fire-button"
            disableElevation
            variant="filter"
            className={filter === EntityType.DAILYFIRE ? 'Mui-selected' : ''}
            onClick={() => {
              analytics.track('Click', {
                element_id: 'notes-filter-by-daily-fire-button',
                type: 'BUTTON'
              });
              noteStore.set.filter(EntityType.DAILYFIRE);
            }}
          >
            {i18n.t('notes.daily-fire')}
          </Button>
          <Button
            data-testid="notes-filter-by-featured-button"
            id="notes-filter-by-featured-button"
            disableElevation
            variant="filter"
            className={
              filter === EntityType.FEATURED_VIDEO ? 'Mui-selected' : ''
            }
            onClick={() => {
              analytics.track('Click', {
                element_id: 'notes-filter-by-featured-button',
                type: 'BUTTON'
              });
              noteStore.set.filter(EntityType.FEATURED_VIDEO);
            }}
          >
            {i18n.t({ id: 'notes.featured', message: 'Featured Videos' })}
          </Button>
          <Button
            data-testid="notes-filter-by-courses-button"
            id="notes-filter-by-courses-button"
            disableElevation
            variant="filter"
            className={
              filter
                ? [
                    EntityType.COURSE,
                    EntityType.COURSE_CHAPTER,
                    EntityType.COURSE_LESSON
                  ].includes(filter)
                  ? 'Mui-selected'
                  : ''
                : undefined
            }
            onClick={() => {
              analytics.track('Click', {
                element_id: 'notes-filter-by-courses-button',
                type: 'BUTTON'
              });
              noteStore.set.filter(EntityType.COURSE_LESSON);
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
              filter
                ? [EntityType.EVENT, EntityType.REPLAY].includes(filter)
                  ? 'Mui-selected'
                  : ''
                : undefined
            }
            onClick={() => {
              analytics.track('Click', {
                element_id: 'notes-filter-by-event-button',
                type: 'BUTTON'
              });
              noteStore.set.filter(EntityType.REPLAY);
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
                  checked={pinned}
                  onChange={(event: ChangeEvent<HTMLInputElement>) => {
                    analytics.track('Click', {
                      element_id: 'notes-filter-by-pinned-checkbox',
                      type: 'CHECKBOX',
                      checked: event.target.checked
                    });
                    noteStore.set.pinned(event.target.checked);
                  }}
                  inputProps={{ 'aria-label': i18n.t('notes.pinned') }}
                />
              }
            />
          </FormGroup>
        </Box>
      </Box>
    </>
  );
}
