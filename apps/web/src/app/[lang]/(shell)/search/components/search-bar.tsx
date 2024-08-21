import { useSearchAutocomplete } from '@/api/entities/search-autocomplete';
import { SearchEntityItem } from '@/api/entities/types';
import brendonAI from '@/assets/icons/brendon-ai.webp';
import { Nullable } from '@/types';
import { getEntityPath } from '@/utils/get-entity-path';
import { absoluteFill } from '@/utils/styles';
import { useLingui } from '@lingui/react';
import {
  AutocompleteChangeDetails,
  AutocompleteChangeReason,
  AutocompleteValue
} from '@mui/base/useAutocomplete/useAutocomplete';
import { ChevronLeft, SearchOutlined } from '@mui/icons-material';
import { Autocomplete, Theme, useMediaQuery } from '@mui/material';
import Box from '@mui/material/Box';
import IconButton from '@mui/material/IconButton';
import { outlinedInputClasses } from '@mui/material/OutlinedInput';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import { styled, alpha } from '@mui/material/styles';
import InputAdornment, {
  inputAdornmentClasses
} from '@mui/material/InputAdornment';
import { svgIconClasses } from '@mui/material/SvgIcon';
import SearchIcon from '@mui/icons-material/Search';
import Image from 'next/legacy/image';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { SyntheticEvent, useEffect, useRef, useState } from 'react';
import parse from 'autosuggest-highlight/parse';
import match from 'autosuggest-highlight/match';
import { useDebounceValue } from 'usehooks-ts';

const StyledTextField = styled(TextField, {
  shouldForwardProp: (propName) => propName !== 'expanded'
})<{ expanded: boolean }>(({ theme, expanded }) => ({
  [`&, .${outlinedInputClasses.root}, .${inputAdornmentClasses.root}, .${outlinedInputClasses.input}`]:
    {
      color: expanded ? theme.palette.text.primary : 'inherit',
      [`.${inputAdornmentClasses.root} .${svgIconClasses.root}, &::placeholder`]:
        {
          opacity: 0.7
        }
    },

  [`.${outlinedInputClasses.root}`]: {
    border: 'none!important',
    backgroundColor: alpha(
      expanded && theme.palette.mode === 'dark'
        ? theme.palette.common.white
        : theme.palette.common.black,
      0.12
    )
  },

  [`.${outlinedInputClasses.notchedOutline}`]: {
    borderColor: 'transparent',
    borderWidth: `1px!important`
  },

  [`&:hover, .${outlinedInputClasses.root}:hover`]: {
    [`.${outlinedInputClasses.notchedOutline}`]: {
      borderColor: alpha(theme.palette.background.paper, 0.25)
    }
  },

  [`&.${outlinedInputClasses.focused}, &:focus, &:focus-within`]: {
    [`&, .${outlinedInputClasses.root}, .${inputAdornmentClasses.root}, .${outlinedInputClasses.input}`]:
      {
        color: theme.palette.text.primary
      },
    [`&, &:hover, .${outlinedInputClasses.root}:hover`]: {
      [`.${outlinedInputClasses.notchedOutline}, .${outlinedInputClasses.notchedOutline}:hover`]:
        {
          borderColor: 'transparent'
        }
    },
    ...(!expanded && {
      [`.${outlinedInputClasses.root}`]: {
        backgroundColor: theme.palette.background.paper
      }
    })
  }
}));

export type SearchBarProps = {
  'aria-label': string;
  parent_id: string;
};

export function SearchBar(props: SearchBarProps) {
  const [visible, setVisible] = useState(false);
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { i18n } = useLingui();

  const query = (searchParams.get('query') ?? '').trim();
  const [debouncedValue, setDebouncedValue] = useDebounceValue('', 500);
  const [inputValue, setInputValue] = useState(query);

  const { data: autocompleteOptions = [] } = useSearchAutocomplete({
    query: debouncedValue
  });

  const handleSearch = (
    event: SyntheticEvent,
    value: AutocompleteValue<Nullable<SearchEntityItem>, false, false, true>,
    reason: AutocompleteChangeReason,
    details?: AutocompleteChangeDetails<SearchEntityItem>
  ) => {
    if (details?.option && reason === 'selectOption') {
      event.preventDefault();
      analytics.track('Search', {
        element_id: 'search',
        parent_id: props.parent_id,
        type: 'BUTTON'
      });
      router.push(getEntityPath(details.option));
    }
    const trimmedValue = (value as string)?.trim();
    if (reason === 'createOption' && trimmedValue) {
      event.preventDefault();
      analytics.track('Search', {
        element_id: 'search',
        parent_id: props.parent_id,
        type: 'BUTTON'
      });
      router.push(`/search?query=${trimmedValue}`);
    }
  };

  const isSmallView = useMediaQuery((theme: Theme) =>
    theme.breakpoints.down('lg')
  );

  useEffect(() => {
    setInputValue(query);
  }, [pathname, query]);

  useEffect(() => {
    setDebouncedValue(inputValue?.trim());
    return () => setDebouncedValue.cancel();
  }, [setDebouncedValue, inputValue]);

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
        <Autocomplete
          data-testid="nav-search-bar"
          freeSolo
          options={autocompleteOptions}
          filterOptions={(x) => x}
          inputValue={inputValue}
          onInputChange={(event, newInputValue, reason) => {
            setInputValue(reason === 'input' ? newInputValue : '');
          }}
          getOptionLabel={(option) =>
            (typeof option === 'string' ? option : option.title) as string
          }
          onChange={handleSearch}
          sx={{
            flex: 1,
            width: {
              xs: '100%',
              md: 360
            },
            display: {
              xs: visible ? 'flex' : 'none',
              lg: 'flex'
            }
          }}
          renderOption={(props, option, { inputValue }) => {
            const matches = match(option.title || '', inputValue, {
              insideWords: true
            });
            const parts = parse(option.title || '', matches);
            return (
              <li {...props}>
                <div>
                  {parts.map((part, index) => (
                    <span
                      key={index}
                      style={{
                        fontWeight: part.highlight ? 700 : 400
                      }}
                    >
                      {part.text}
                    </span>
                  ))}
                </div>
              </li>
            );
          }}
          renderInput={(params) => (
            <StyledTextField
              {...params}
              id="search"
              data-testid="search"
              placeholder={i18n.t('search.inputPlaceholder')}
              InputProps={{
                ...params.InputProps,
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon />
                  </InputAdornment>
                )
              }}
              size="small"
              color="secondary"
              margin="none"
              aria-label={props['aria-label']}
              expanded={visible && isSmallView}
            />
          )}
        />
        <IconButton
          data-testid="nav-brendon-ai"
          id="brendon-ai-button"
          href="/ai/brendon"
          aria-label={i18n.t('common.brendonAI')}
          onClick={() => {
            analytics.track('Click', {
              element_id: 'brendon-ai-button',
              parent_id: props.parent_id,
              type: 'BUTTON'
            });
          }}
          sx={{
            p: 0.5,
            borderRadius: 1.5,
            display: {
              xs: visible ? 'flex' : 'none',
              sm: 'flex'
            }
          }}
        >
          <Image
            src={brendonAI}
            width={40}
            height={40}
            alt={i18n.t('common.brendonAI')}
          />
        </IconButton>
      </Stack>
    </>
  );
}
