import { SearchEntityItem } from '@/api/entities/types';
import { Nullable } from '@/types';
import { useLingui } from '@lingui/react';
import {
  AutocompleteChangeDetails,
  AutocompleteChangeReason,
  AutocompleteValue
} from '@mui/base/useAutocomplete/useAutocomplete';
import SearchIcon from '@mui/icons-material/Search';
import { Autocomplete, InputAdornment } from '@mui/material';
import match from 'autosuggest-highlight/match';
import parse from 'autosuggest-highlight/parse';
import { useRouter } from 'next/navigation';
import { SyntheticEvent } from 'react';
import { StyledTextField } from './styled-text-field';

export type SearchInputProps = {
  ariaLabel: string;
  inputValue: string;
  setInputValue: (value: string) => void;
  options: SearchEntityItem[];
  visible: boolean;
  isSmallView: boolean;
  isFetching: boolean;
  onSearch: (
    event: SyntheticEvent,
    value: AutocompleteValue<Nullable<SearchEntityItem>, false, false, true>,
    reason: AutocompleteChangeReason,
    details?: AutocompleteChangeDetails<SearchEntityItem>
  ) => void;
};

export function SearchInput({
  ariaLabel,
  inputValue,
  setInputValue,
  options,
  visible,
  isSmallView,
  isFetching,
  onSearch
}: SearchInputProps) {
  const router = useRouter();
  const { i18n } = useLingui();

  return (
    <Autocomplete
      data-testid="nav-search-bar"
      freeSolo
      options={options}
      filterOptions={(x) => x}
      inputValue={inputValue}
      onInputChange={(event, newInputValue, reason) => {
        setInputValue(reason === 'input' ? newInputValue : '');
      }}
      getOptionLabel={(option) =>
        (typeof option === 'string' ? option : option.title) as string
      }
      onChange={onSearch}
      loading={isFetching}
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
          aria-label={ariaLabel}
          expanded={visible && isSmallView}
        />
      )}
    />
  );
}
