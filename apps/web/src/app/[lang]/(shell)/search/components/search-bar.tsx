'use client';

import { useSearchAutocomplete } from '@/api/entities/search-autocomplete';
import { SearchEntityItem } from '@/api/entities/types';
import { useCleanPathname } from '@/hooks/use-clean-pathname';
import { Nullable } from '@/types';
import { absoluteFill } from '@/utils/styles';
import { useLingui } from '@lingui/react';
import {
  AutocompleteChangeDetails,
  AutocompleteChangeReason,
  AutocompleteValue
} from '@mui/base/useAutocomplete/useAutocomplete';
import { ChevronLeft, SearchOutlined } from '@mui/icons-material';
import { Theme, useMediaQuery } from '@mui/material';
import Box from '@mui/material/Box';
import IconButton from '@mui/material/IconButton';
import Stack from '@mui/material/Stack';
import { useRouter } from '@/hooks/use-router';
import { useSearchParams } from 'next/navigation';
import { SyntheticEvent, useCallback, useEffect, useState } from 'react';
import { BrendonAIButton } from './brendon-ai-button';
import { SearchInput } from './search-input';

export type SearchBarProps = {
  'aria-label': string;
  parent_id: string;
};

export function SearchBar(props: SearchBarProps) {
  const [visible, setVisible] = useState(false);
  const router = useRouter();
  const pathname = useCleanPathname();
  const searchParams = useSearchParams();
  const { i18n } = useLingui();

  const query = (searchParams.get('query') ?? '').trim();
  const [inputValue, setInputValue] = useState(query);

  const { data: autocompleteOptions = [], isFetching } = useSearchAutocomplete({
    query: inputValue.trim()
  });

  useEffect(() => {
    setInputValue(query);
  }, [pathname, query]);

  const handleSearch = useCallback(
    (
      event: SyntheticEvent,
      value: AutocompleteValue<Nullable<SearchEntityItem>, false, false, true>,
      reason: AutocompleteChangeReason,
      details?: AutocompleteChangeDetails<SearchEntityItem>
    ) => {
      const trackAndNavigate = (queryContent: string, elementId: string) => {
        event.preventDefault();
        analytics.track('Universal Search', {
          element_id: elementId,
          query_content: queryContent,
          parent_id: props.parent_id,
          type: 'SEARCH_BAR'
        });
        router.push(`/search?query=${queryContent}`);
      };

      if (
        reason === 'selectOption' &&
        details?.option &&
        details.option.title
      ) {
        trackAndNavigate(details.option.title, 'search-auto-complete');
      } else if (reason === 'createOption') {
        const trimmedValue = (value as string)?.trim();
        if (trimmedValue) {
          trackAndNavigate(trimmedValue, 'search-bar');
        }
      }
    },
    [props.parent_id, router]
  );

  const isSmallView = useMediaQuery((theme: Theme) =>
    theme.breakpoints.down('lg')
  );

  return (
    <>
      <IconButton
        aria-label={i18n.t('common.search')}
        onClick={() => setVisible(true)}
        sx={{ display: { xs: 'flex', lg: 'none' } }}
        color="inherit"
      >
        <SearchOutlined />
      </IconButton>
      <Stack
        alignItems="center"
        sx={
          visible && isSmallView
            ? {
                ...absoluteFill,
                zIndex: 1,
                mx: '0px!important',
                pl: 1,
                pr: 2,
                backgroundColor: 'background.paper',
                backgroundImage: 'var(--mui-overlays-1)',
                boxShadow: 2
              }
            : {}
        }
      >
        {!(visible && isSmallView) && (
          <Box
            style={{ marginLeft: 16 }}
            sx={{ display: { xs: 'none', lg: 'flex' } }}
          />
        )}
        {visible && isSmallView && (
          <IconButton
            aria-label={i18n.t('common.backLink')}
            onClick={() => setVisible(false)}
          >
            <ChevronLeft />
          </IconButton>
        )}
        <SearchInput
          ariaLabel={props['aria-label']}
          inputValue={inputValue}
          setInputValue={setInputValue}
          options={autocompleteOptions}
          visible={visible}
          isSmallView={isSmallView}
          isFetching={isFetching}
          onSearch={handleSearch}
        />

        <BrendonAIButton parent_id={props.parent_id} visible={visible} />
      </Stack>
    </>
  );
}
