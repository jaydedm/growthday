'use client';

import { InfiniteLoader } from '@/components/infinite-loader';
import { JournalType } from '@/__generated__/API';
import { outlinedInputClasses } from '@mui/material/OutlinedInput';
import { styled } from '@mui/material/styles';
import { CSSProperties, KeyboardEvent, useRef, useState } from 'react';
import { journalPrompts } from '../constants/journal-prompts';
import { useLingui } from '@lingui/react';
import { SearchOutlined } from '@mui/icons-material';
import InputAdornment from '@mui/material/InputAdornment';
import MenuItem from '@mui/material/MenuItem';
import TextField from '@mui/material/TextField';
import { JournalEmptyState } from './journal-empty-state';
import { JournalEntry } from './journal-entry';
import { Loading } from '@/components/loading';
import { useSearchJournals } from '../api/search';
import { Trans } from '@lingui/macro';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { visuallyHidden } from '@mui/utils';

const StyledTextField = styled(TextField)(({ theme: { palette } }) => ({
  [`.${outlinedInputClasses.root}`]: {
    backgroundColor: palette.background.paper,
  },
  [`.${outlinedInputClasses.notchedOutline}`]: {
    display: 'none',
  },
}));

export function JournalHistory() {
  const [query, setQuery] = useState('');
  const [journalType, setJournalType] = useState<'' | JournalType>('');

  const inputRef = useRef<HTMLInputElement>(null);
  const { i18n } = useLingui();
  const { data, isLoading, hasNextPage, fetchNextPage, isFetchingNextPage } =
    useSearchJournals({
      query,
      journalType: journalType ? [journalType] : undefined,
    });

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    const value = inputRef.current?.value ?? '';
    if (e.key === 'Enter') {
      e.preventDefault();
      setQuery(value);
    }
  };

  return (
    <Stack spacing={2} direction="column">
      <Stack alignItems="center" justifyContent="space-between">
        <Typography variant="h6" component="h3">
          <Trans id="journal.historyTitle">Activity</Trans>
        </Typography>
        <Stack alignItems="center">
          <StyledTextField
            inputRef={inputRef}
            defaultValue={query}
            onKeyDown={handleKeyDown}
            size="small"
            placeholder={i18n.t({
              id: 'journal.searchPlaceholder',
              message: 'Search',
            })}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchOutlined />
                </InputAdornment>
              ),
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
              style: visuallyHidden,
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
            <JournalEntry journal={journal} key={journal.id} />
          ))}
          <InfiniteLoader
            py={4}
            isLoading={isFetchingNextPage}
            hasMore={hasNextPage}
            loadMore={fetchNextPage}
          >
            <Loading />
          </InfiniteLoader>
        </Stack>
      ) : isLoading ? (
        <Loading />
      ) : (
        <JournalEmptyState />
      )}
    </Stack>
  );
}
