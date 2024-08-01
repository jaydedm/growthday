'use client';

import { JournalLoadingState } from './journal-loading-state';
import { InfiniteLoader } from '@/components/infinite-loader';
import { JournalType } from '@/__generated__/API';
import { outlinedInputClasses } from '@mui/material/OutlinedInput';
import { styled } from '@mui/material/styles';
import { KeyboardEvent, useRef, useState } from 'react';
import { journalPrompts } from '../constants/journal-prompts';
import { useLingui } from '@lingui/react';
import { useDebounceCallback } from 'usehooks-ts';
import { SearchOutlined } from '@mui/icons-material';
import InputAdornment from '@mui/material/InputAdornment';
import MenuItem from '@mui/material/MenuItem';
import TextField from '@mui/material/TextField';
import { JournalEmptyState } from './journal-empty-state';
import { JournalEntry } from './journal-entry';
import { useSearchJournals } from '../api/search';
import { Trans } from '@lingui/macro';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { visuallyHidden } from '@mui/utils';

const StyledTextField = styled(TextField)(({ theme: { palette } }) => ({
  [`.${outlinedInputClasses.root}`]: {
    backgroundColor: palette.background.paper
  },
  [`.${outlinedInputClasses.notchedOutline}`]: {
    display: 'none'
  }
}));

export function JournalHistory() {
  const [query, setQuery] = useState('');
  const debouncedSetQuery = useDebounceCallback(setQuery, 500);
  const [journalType, setJournalType] = useState<'' | JournalType>('');

  const inputRef = useRef<HTMLInputElement>(null);
  const { i18n } = useLingui();
  const { data, isLoading, hasNextPage, fetchNextPage, isFetchingNextPage } =
    useSearchJournals({
      query,
      journalType: journalType ? [journalType] : undefined
    });

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    const value = inputRef.current?.value ?? '';
    if (e.key === 'Enter') {
      e.preventDefault();
      setQuery(value);
    }
  };

  // clear out value if empty
  const handleInput = () => {
    const value = inputRef.current?.value ?? '';
    debouncedSetQuery.cancel?.();
    if (!value) {
      debouncedSetQuery(value);
    }
  };

  return (
    <Stack minHeight="calc(100vh - 128px)" spacing={2} direction="column">
      <Stack alignItems="center" justifyContent="space-between">
        <Typography variant="h6" component="h3">
          <Trans id="journal.historyTitle">Activity</Trans>
        </Typography>
        <Stack alignItems="center">
          <StyledTextField
            type="search"
            inputRef={inputRef}
            defaultValue={query}
            onKeyDown={handleKeyDown}
            onInput={handleInput}
            size="small"
            placeholder={i18n.t({
              id: 'journal.searchPlaceholder',
              message: 'Search'
            })}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchOutlined />
                </InputAdornment>
              )
            }}
          />
          <StyledTextField
            sx={{ minWidth: 120 }}
            value={journalType}
            onChange={(e) => setJournalType(e.target.value as JournalType)}
            SelectProps={{ displayEmpty: true }}
            size="small"
            select
            label={i18n.t('journal.aria.filter-label')}
            InputLabelProps={{
              style: visuallyHidden
            }}
          >
            <MenuItem value="">
              <Trans id="journal.allFilter">All</Trans>
            </MenuItem>
            {journalPrompts.map((prompt) => (
              <MenuItem value={prompt.id} key={prompt.id}>
                {i18n.t(prompt.title)}
              </MenuItem>
            ))}
          </StyledTextField>
        </Stack>
      </Stack>
      {!!data?.length ? (
        <Stack direction="column">
          {data.map((journal) => (
            <JournalEntry query={query} journal={journal} key={journal.id} />
          ))}
          <InfiniteLoader
            isLoading={isFetchingNextPage}
            hasMore={hasNextPage}
            loadMore={fetchNextPage}
          >
            <Stack direction="column">
              <JournalLoadingState />
            </Stack>
          </InfiniteLoader>
        </Stack>
      ) : isLoading ? (
        <JournalLoadingState />
      ) : (
        <JournalEmptyState query={query} journalType={journalType} />
      )}
    </Stack>
  );
}
