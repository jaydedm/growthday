'use client';

import { EntityType, NoteParentType } from '@/__generated__/API';
import { SearchInput } from '@/components/search-input';
import { noteStore } from '@/stores/note-store';
import { Trans } from '@lingui/macro';
import { useLingui } from '@lingui/react';
import Box from '@mui/material/Box';
import Checkbox from '@mui/material/Checkbox';
import FormControlLabel from '@mui/material/FormControlLabel';
import FormGroup from '@mui/material/FormGroup';
import MenuItem from '@mui/material/MenuItem';
import Select, { SelectChangeEvent } from '@mui/material/Select';
import Typography from '@mui/material/Typography';
import { ChangeEvent, KeyboardEvent, useRef } from 'react';

export function NotePageHeaderMobile() {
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

  const handleChangeFilter = (event: SelectChangeEvent) => {
    const value = event.target.value;
    switch (value) {
      case 'all':
        noteStore.set.filter(undefined);
        break;
      case NoteParentType.MEETUP:
        noteStore.set.filter({
          entityType: undefined,
          parentType: NoteParentType.MEETUP
        });
        break;
      case EntityType.EVENT:
        noteStore.set.filter({
          entityType: [EntityType.EVENT, EntityType.REPLAY],
          parentType: NoteParentType.ENTITY
        });
        break;
      default:
        noteStore.set.filter({
          entityType: [value as EntityType],
          parentType: NoteParentType.ENTITY
        });
    }
  };

  const selectValue = filter?.entityType
    ? filter.entityType[0]
    : filter?.parentType || 'all';

  return (
    <>
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'row',
          flexGrow: 1
        }}
      >
        <SearchInput
          ref={searchRef}
          defaultValue={query}
          placeholder={i18n.t({
            id: 'notes.search-label',
            message: 'Search Notes'
          })}
          onKeyDown={handleKeyDown}
          onInput={handleInput}
          fullWidth
        />
      </Box>
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'row',
          justifyContent: 'space-between'
        }}
      >
        <Box>
          <Select
            id="notes-filter"
            displayEmpty
            value={selectValue}
            onChange={handleChangeFilter}
            sx={{ height: '30px', mt: 2 }}
          >
            <MenuItem value={'all'}>
              <Trans id="notes.all">All Notes</Trans>
            </MenuItem>
            <MenuItem value={EntityType.DAILYFIRE}>
              <Trans id="notes.daily-fire">Daily Fire</Trans>
            </MenuItem>
            <MenuItem value={EntityType.COURSE_LESSON}>
              <Trans id="notes.courses">Courses</Trans>
            </MenuItem>
            <MenuItem value={EntityType.EVENT}>
              <Trans id="notes.events">Events</Trans>
            </MenuItem>
            <MenuItem value={EntityType.FEATURED_VIDEO}>
              <Trans id="notes.featured">Featured Videos</Trans>
            </MenuItem>
            <MenuItem value={NoteParentType.MEETUP}>
              <Trans id="notes.meetups">Meetups</Trans>
            </MenuItem>
          </Select>
        </Box>
        <Box sx={{ mt: 1 }}>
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
