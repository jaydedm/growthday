'use client';

import { useSearchNotes } from '@/api/notes/search';
import { noteStore } from '@/stores/note-store';
import { Trans } from '@lingui/macro';
import Box from '@mui/material/Box';
import Divider from '@mui/material/Divider';
import Paper from '@mui/material/Paper';
import { useTheme } from '@mui/material/styles';
import Typography from '@mui/material/Typography';
import useMediaQuery from '@mui/material/useMediaQuery';
import Image from 'next/image';
import { ReactNode, useEffect } from 'react';
import { Virtuoso } from 'react-virtuoso';
import { useDebounceCallback } from 'usehooks-ts';
import noSearchResults from './no-search-results.svg';
import { NoteListItem } from './note-list-item';
import { NoteListItemMobile } from './note-list-item-mobile';
import { NoteListLoading } from './note-list-loading';
import noteLogo from './note-logo.svg';
import { NotePageHeader } from './note-page-header';
import { NotePageHeaderMobile } from './note-page-header-mobile';

export function NoteList() {
  const query = noteStore.use.query();
  const theme = useTheme();
  const isMediumOrLargerScreen = useMediaQuery(theme.breakpoints.up('md'));

  const {
    data: notes,
    isLoading,
    hasNextPage,
    fetchNextPage,
    isFetchingNextPage
  } = useSearchNotes();

  const handleEscape = useDebounceCallback((event: KeyboardEvent) => {
    if (event.key === 'Escape') {
      noteStore.set.selected(undefined);
    }
  }, 200);

  useEffect(() => {
    document.addEventListener('keyup', handleEscape);
    return () => {
      document.removeEventListener('keyup', handleEscape);
    };
  }, [handleEscape]);

  const renderEmptyState = (iconSrc: string, message: ReactNode) => (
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
          src={iconSrc}
          width={180}
          height={180}
          alt={'Notes Icon'}
          style={{ width: '180px', height: 'auto' }}
        />
        <Typography align="center" sx={{ mt: 1 }}>
          {message}
        </Typography>
      </Box>
    </Box>
  );

  return (
    <Box>
      {/* TODO: Move this into the PageLayout */}
      <Box sx={{ display: { xs: 'block', md: 'none' } }}>
        <NotePageHeaderMobile />
      </Box>
      <Box sx={{ display: { xs: 'none', md: 'block' } }}>
        <NotePageHeader />
      </Box>

      {isLoading && <NoteListLoading />}

      <Paper sx={{ mt: 2 }}>
        {!isLoading &&
          query.length === 0 &&
          notes?.length === 0 &&
          renderEmptyState(
            noteLogo,
            <Trans id="notes.no-notes">You currently have no notes.</Trans>
          )}
        {!isLoading &&
          query.length > 0 &&
          notes?.length === 0 &&
          renderEmptyState(
            noSearchResults,
            <Trans id="notes.no-results">
              No search results for <strong>&quot;{query}&quot;</strong>
            </Trans>
          )}
        {(notes || []).length > 0 && (
          <Virtuoso
            style={{
              height: `calc(100vh - ${isMediumOrLargerScreen ? '270px' : '230px'})`
            }}
            data={notes}
            endReached={() => {
              if (hasNextPage && !isFetchingNextPage) {
                fetchNextPage();
              }
            }}
            // TODO: do we want to increase viewport size to trigger load sooner than reaching end of scroll?
            // increaseViewportBy={2500}
            itemContent={(index, note) => {
              return (
                // <Box key={`note-${note?.id || 'undefined'}-${index}`}>
                <Box>
                  {isMediumOrLargerScreen ? (
                    <NoteListItem note={note} />
                  ) : (
                    <NoteListItemMobile note={note} />
                  )}
                  {index < (notes || []).length - 1 && <Divider />}
                </Box>
              );
            }}
            components={{
              Footer: () => {
                if (!isFetchingNextPage) {
                  return null;
                } else {
                  return (
                    <Box
                      display="flex"
                      flexDirection="column"
                      alignContent="center"
                      justifyContent="center"
                    >
                      <Divider />
                      <Box sx={{ p: 2 }}>
                        <Typography>
                          <Trans id="notes.loading">
                            Loading more notes...
                          </Trans>
                        </Typography>
                      </Box>
                    </Box>
                  );
                }
              }
            }}
          />
        )}
      </Paper>
    </Box>
  );
}
