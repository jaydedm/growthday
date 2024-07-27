'use client';

import Image from 'next/image';
import { useEffect } from 'react';
import { useDebounceCallback } from 'usehooks-ts';
import { InfiniteLoader } from '@/components/infinite-loader';
import { Loading } from '@/components/loading';
import { useTheme } from '@mui/material/styles';
import useMediaQuery from '@mui/material/useMediaQuery';
import Box from '@mui/material/Box';
import Divider from '@mui/material/Divider';
import Paper from '@mui/material/Paper';
import Skeleton from '@mui/material/Skeleton';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { Trans } from '@lingui/macro';
import { NoteListItem } from './note-list-item';
import { NoteListItemMobile } from './note-list-item-mobile';
import { useSearchNotes } from '../api/list';
import { NoteItem } from '../types';
import noteLogo from './note-logo.svg';
import noSearchResults from './no-search-results.svg';
import { NotePageHeader } from './note-page-header';
import { NotePageHeaderMobile } from './note-page-header-mobile';
import { searchStore } from '@/stores/search-store';
import { noteStore } from '@/stores/note-store';

export default function NoteList() {
  const query = searchStore.use.query();
  const theme = useTheme();
  const isMediumOrLargerScreen = useMediaQuery(theme.breakpoints.up('md'));
  const pinned = noteStore.use.pinned();
  const {
    data: searchNotesData,
    isLoading,
    hasNextPage,
    fetchNextPage,
    isFetchingNextPage
  } = useSearchNotes();

  const notes = (searchNotesData ?? [])
    .filter((note) => {
      const hasContent = note.content.length > 0;
      const matchesPinnedFilter = pinned ? note.pinned === true : true;
      return hasContent && matchesPinnedFilter;
    }
    );

  const noteListItems = notes
    .map((note: NoteItem, idx: number) => (
      <Box key={note.id || `note-${idx}`}>
        {isMediumOrLargerScreen ? (
          <NoteListItem note={note} />
        ) : (
          <NoteListItemMobile note={note} />
        )}
        {idx < notes.length && <Divider />}
      </Box>
    ));

  const handleEscape = useDebounceCallback(async (event: KeyboardEvent) => {
    if (event.key === 'Escape') {
      noteStore.set.selected(undefined);
    }
  }, 200);


  useEffect(() => {
    document.addEventListener('keyup', handleEscape);

    // Cleanup the event listener on component unmount
    return () => {
      document.removeEventListener('keyup', handleEscape);
    };
  }, []);

  return (
    <Box sx={{ p: 3 }}>
      {isMediumOrLargerScreen ? <NotePageHeader /> : <NotePageHeaderMobile />}
      {isLoading && (
        <Stack direction="column" spacing={0} sx={{ mt: 2 }}>
          <Skeleton
            variant="rounded"
            width={'100%'}
            height={'180px'}
            sx={{
              bottomLeftRadius: '0',
              bottomRightRadius: '0'
            }}
          />
          <Divider />
          <Skeleton
            variant="rounded"
            width={'100%'}
            height={'180px'}
            sx={{
              topLeftRadius: '0',
              topRightRadius: '0'
            }}
          />
        </Stack>
      )}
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
        {!isLoading && noteListItems}
        {!pinned && (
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
