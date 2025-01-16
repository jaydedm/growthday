'use client'
import { useTheme } from '@mui/material/styles';
import { styled } from '@mui/material/styles';
import useMediaQuery from '@mui/material/useMediaQuery';
import { EntityType, NoteParentType } from '@/__generated__/API';
import { SearchInput } from '@/components/search-input';
import { noteStore } from '@/stores/note-store';
import { Trans } from '@lingui/macro';
import { useLingui } from '@lingui/react';
import Box from '@mui/material/Box';
import Checkbox from '@mui/material/Checkbox';
import FormControlLabel from '@mui/material/FormControlLabel';
import FormGroup from '@mui/material/FormGroup';
import Tabs from '@mui/material/Tabs';
import Tab from '@mui/material/Tab';
import Typography from '@mui/material/Typography';
import { ChangeEvent, KeyboardEvent, SyntheticEvent, useRef } from 'react';

const CustomTab = styled(Tab)(({ theme }) => ({
  marginRight: '10px',
  borderRadius: '6px',
  backgroundColor: theme.palette.mode === 'dark' ? theme.palette.grey[900] : '#FFF',
  fontSize: '14px',
  '&:hover': {
    backgroundColor:
      theme.palette.mode === 'dark'
        ? theme.palette.grey[800]
        : theme.palette.grey[300],
    color:
      theme.palette.mode === 'dark'
        ? '#FFF'
        : theme.palette.text.primary
  },
  '&.Mui-selected': {
    backgroundColor: theme.palette.mode === 'dark' ? '#FFF' : '#000',
    color: theme.palette.mode === 'dark' ? '#000' : '#FFF'
  }
}));

export function NotePageHeader() {
  const theme = useTheme();
  const isSmall = useMediaQuery(theme.breakpoints.down('md'));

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

  const selectValue = filter?.entityType
    ? filter.entityType[0]
    : filter?.parentType || 'all';

  const handleChange = (_: SyntheticEvent, newValue: typeof selectValue) => {
    analytics.track('Click', {
      element_id: `notes-${newValue.toLowerCase()}`,
      parent_id: 'Notes',
      type: 'TAB'
    });
    switch (newValue) {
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
          entityType: [newValue as EntityType],
          parentType: NoteParentType.ENTITY
        });
    }
  }

  return (
    <Box>

      {/* title and search */}
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'row',
          justifyContent: 'space-between'
        }}
      >
        {!isSmall && (
          <Typography
            data-testid="notes-title"
            variant="h5"
            component="h1"
            fontWeight={600}
          >
            <Trans id="notes.title">Notes</Trans>
          </Typography>
        )}
        <SearchInput
          ref={searchRef}
          defaultValue={query}
          placeholder={i18n.t({
            id: 'notes.search-label',
            message: 'Search Notes'
          })}
          onKeyDown={handleKeyDown}
          onInput={handleInput}
          fullWidth={isSmall}
        />
      </Box>

      <Box sx={{ mt: 2, display: 'flex', flexDirection: 'row', justifyContent: 'space-between' }}>
        <Tabs
          value={selectValue}
          onChange={handleChange}
          aria-label="Note Categories" // translate
          variant="scrollable"
          allowScrollButtonsMobile
          sx={{
            '& .MuiTabs-indicator': {
              display: 'none'
            },
            '& .Mui-disabled': {
              display: 'none'
            }
          }}
        >
          <CustomTab
            id="notes-all"
            value="all"
            label={<Trans id="notes.all">All Notes</Trans>}
          />
          <CustomTab
            id="notes-dailyfire"
            value={EntityType.DAILYFIRE}
            label={<Trans id="notes.daily-fire">Daily Fire</Trans>}
          />
          <CustomTab
            id="notes-course-lesson"
            value={EntityType.COURSE_LESSON}
            label={<Trans id="notes.courses">Courses</Trans>}
          />
          <CustomTab
            id="notes-event"
            value={EntityType.EVENT}
            label={<Trans id="notes.events">Events</Trans>}
          />
          <CustomTab
            id="notes-featured-video"
            value={EntityType.FEATURED_VIDEO}
            label={<Trans id="notes.featured">Featured Videos</Trans>}
          />
          <CustomTab
            id="notes-meetup"
            value={NoteParentType.MEETUP}
            label={<Trans id="notes.meetups">Meetups</Trans>}
          />
          <CustomTab
            id="notes-challenge"
            value={EntityType.CHALLENGE}
            label={<Trans id="notes.challenges">Challenges</Trans>}
          />
        </Tabs>

        <Box sx={{ ml: 2 }}>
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
    </Box>
  )
}
