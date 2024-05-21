'use client';

import { InfiniteLoader } from '@/components/infinite-loader';
// import { JournalType } from '@/models';
import { outlinedInputClasses } from '@mui/material/OutlinedInput';
import { styled } from '@mui/material/styles';
import { KeyboardEvent, useRef, useState } from 'react';
import { journalPrompts } from '../constants/journal-prompts';
import { useLingui } from '@lingui/react';
import { SearchOutlined } from '@mui/icons-material';
import InputAdornment from '@mui/material/InputAdornment';
import MenuItem from '@mui/material/MenuItem';
import TextField from '@mui/material/TextField';
import { JournalEmptyState } from './journal-empty-state';
// import { JournalEntry } from './journal-entry';
import { Loading } from '@/components/loading';
// import { useListJournals } from '../api/list';
import { Trans } from '@lingui/macro';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

const StyledTextField = styled(TextField)(({ theme: { palette } }) => ({
  [`.${outlinedInputClasses.root}`]: {
    backgroundColor: palette.background.paper,
  },
  [`.${outlinedInputClasses.notchedOutline}`]: {
    display: 'none',
  },
}));

export function JournalHistory() {
  const [searchTerm, setSearchTerm] = useState('');

  const [selectedJournalType, setSelectedJournalType] = useState<
    '' | any // JournalType
  >('');

  const inputRef = useRef<HTMLInputElement>(null);
  const { i18n } = useLingui();
  // const { data, isLoading, hasNextPage, fetchNextPage, isFetchingNextPage } =
  //   useListJournals({
  //     searchTerm,
  //     // journalType: selectedJournalType ? selectedJournalType : undefined,
  //   });

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    const value = inputRef.current?.value ?? '';
    if (e.key === 'Enter') {
      e.preventDefault();
      setSearchTerm(value);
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
            defaultValue={searchTerm}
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
            value={selectedJournalType}
            onChange={(e) =>
              setSelectedJournalType(e.target.value as any) // JournalType)
            }
            SelectProps={{ displayEmpty: true }}
            size="small"
            select
          >
            <MenuItem value="">
              <Trans id="journal.allFilter">All</Trans>
            </MenuItem>
            {journalPrompts
              .filter((prompt) => !prompt.isHidden)
              .map((prompt) => (
                <MenuItem value={prompt.id} key={prompt.id}>
                  {i18n.t(prompt.title)}
                </MenuItem>
              ))}
          </StyledTextField>
        </Stack>
      </Stack>
      {/* {!!data?.length ? (
        <Stack direction="column">
          {data.map((journal) => (
            <JournalEntry journal={journal} key={journal.id} />
          ))}
          <InfiniteLoader
            isLoading={isFetchingNextPage}
            hasMore={hasNextPage}
            loadMore={fetchNextPage}
          />
        </Stack>
      ) : isLoading ? (
        <Loading />
      ) : (
        <JournalEmptyState />
      )} */}
    </Stack>
  );
}
