'use client';

import { EntityType, NoteParentType } from '@/__generated__/API';
import { SearchInput } from '@/components/search-input';
import { NoteFilterType, noteStore } from '@/stores/note-store';
import { Trans } from '@lingui/macro';
import { useLingui } from '@lingui/react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Checkbox from '@mui/material/Checkbox';
import FormControlLabel from '@mui/material/FormControlLabel';
import FormGroup from '@mui/material/FormGroup';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { ChangeEvent, KeyboardEvent, useRef } from 'react';

function isEntityType(
  filter: NoteFilterType | null | undefined,
  entityType: EntityType
) {
  return !!(
    filter?.parentType === NoteParentType.ENTITY &&
    (filter?.entityType || []).includes(entityType)
  );
}

export function NotePageHeader() {
  const searchRef = useRef<HTMLInputElement>(null);
  const query = noteStore.use.query();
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
      noteStore.set.query(value);
    }
  };

  const handleInput = () => {
    const value = (searchRef.current?.value ?? '').trim();
    if (!value) {
      noteStore.set.query('');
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
        <Typography
          data-testid="notes-title"
          variant="h5"
          component="h1"
          fontWeight={600}
        >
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
            {i18n.t({ id: 'notes.all', message: 'All Notes' })}
          </Button>
          <Button
            data-testid="notes-filter-by-daily-fire-button"
            id="notes-filter-by-daily-fire-button"
            disableElevation
            variant="filter"
            className={
              isEntityType(filter, EntityType.DAILYFIRE) ? 'Mui-selected' : ''
            }
            onClick={() => {
              analytics.track('Click', {
                element_id: 'notes-filter-by-daily-fire-button',
                type: 'BUTTON'
              });
              noteStore.set.filter({
                entityType: [EntityType.DAILYFIRE],
                parentType: NoteParentType.ENTITY
              });
            }}
          >
            {i18n.t({ id: 'notes.daily-fire', message: 'Daily Fire' })}
          </Button>
          <Button
            data-testid="notes-filter-by-featured-button"
            id="notes-filter-by-featured-button"
            disableElevation
            variant="filter"
            className={
              isEntityType(filter, EntityType.FEATURED_VIDEO)
                ? 'Mui-selected'
                : ''
            }
            onClick={() => {
              analytics.track('Click', {
                element_id: 'notes-filter-by-featured-button',
                type: 'BUTTON'
              });
              noteStore.set.filter({
                entityType: [EntityType.FEATURED_VIDEO],
                parentType: NoteParentType.ENTITY
              });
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
              [
                isEntityType(filter, EntityType.COURSE),
                isEntityType(filter, EntityType.COURSE_CHAPTER),
                isEntityType(filter, EntityType.COURSE_LESSON)
              ].some(Boolean)
                ? 'Mui-selected'
                : ''
            }
            onClick={() => {
              analytics.track('Click', {
                element_id: 'notes-filter-by-courses-button',
                type: 'BUTTON'
              });
              noteStore.set.filter({
                entityType: [EntityType.COURSE_LESSON],
                parentType: NoteParentType.ENTITY
              });
            }}
          >
            {i18n.t({ id: 'notes.courses', message: 'Courses' })}
          </Button>
          <Button
            data-testid="notes-filter-by-event-button"
            id="notes-filter-by-event-button"
            disableElevation
            variant="filter"
            className={
              [isEntityType(filter, EntityType.EVENT)].some(Boolean)
                ? 'Mui-selected'
                : ''
            }
            onClick={() => {
              analytics.track('Click', {
                element_id: 'notes-filter-by-event-button',
                type: 'BUTTON'
              });
              noteStore.set.filter({
                entityType: [EntityType.EVENT, EntityType.REPLAY],
                parentType: NoteParentType.ENTITY
              });
            }}
          >
            {i18n.t({ id: 'notes.events', message: 'Events' })}
          </Button>
          <Button
            data-testid="notes-filter-by-meetup-button"
            id="notes-filter-by-meetup-button"
            disableElevation
            variant="filter"
            className={
              filter?.parentType === NoteParentType.MEETUP ? 'Mui-selected' : ''
            }
            onClick={() => {
              analytics.track('Click', {
                element_id: 'notes-filter-by-meetup-button',
                type: 'BUTTON'
              });
              noteStore.set.filter({
                entityType: undefined,
                parentType: NoteParentType.MEETUP
              });
            }}
          >
            {i18n.t({ id: 'notes.meetups', message: 'Meetups' })}
          </Button>
        </Stack>
        <Box sx={{ mt: 2 }}>
          <FormGroup>
            <FormControlLabel
              label={
                <Typography sx={{ fontSize: '14px' }}>
                  {i18n.t({ id: 'notes.pinned', message: 'Pinned' })}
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
                  inputProps={{
                    'aria-label': i18n.t({
                      id: 'notes.pinned',
                      message: 'Pinned'
                    })
                  }}
                />
              }
            />
          </FormGroup>
        </Box>
      </Box>
    </>
  );
}
