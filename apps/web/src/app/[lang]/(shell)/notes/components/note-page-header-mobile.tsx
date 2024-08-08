'use client';

import { ChangeEvent, useRef, KeyboardEvent } from 'react';
import { useLingui } from '@lingui/react';
import { Trans } from '@lingui/macro';
import Box from '@mui/material/Box';
import Checkbox from '@mui/material/Checkbox';
import FormControlLabel from '@mui/material/FormControlLabel';
import FormGroup from '@mui/material/FormGroup';
import MenuItem from '@mui/material/MenuItem';
import Select, { SelectChangeEvent } from '@mui/material/Select';
import Typography from '@mui/material/Typography';
import { searchStore } from '@/stores/search-store';
import { noteStore } from '@/stores/note-store';
import { EntityType } from '@/__generated__/API';
import { SearchInput } from '@/components/search-input';

export function NotePageHeaderMobile() {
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

  const handleChangeFilter = (event: SelectChangeEvent) => {
    noteStore.set.filter(event.target.value as EntityType);
  };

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
            value={filter}
            onChange={handleChangeFilter}
            sx={{ height: '30px', mt: 2 }}
          >
            <MenuItem value={undefined}>
              <Trans id="notes.all">All Notes</Trans>
            </MenuItem>
            <MenuItem value={EntityType.DAILYFIRE}>
              <Trans id="notes.daily-fire">Daily Fire</Trans>
            </MenuItem>
            <MenuItem value={EntityType.COURSE}>
              <Trans id="notes.courses">Courses</Trans>
            </MenuItem>
            <MenuItem value={EntityType.EVENT}>
              <Trans id="notes.events">Events</Trans>
            </MenuItem>
            <MenuItem value={EntityType.FEATURED_VIDEO}>
              <Trans id="notes.featured">Featured Videos</Trans>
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
