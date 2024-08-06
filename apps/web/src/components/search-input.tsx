import { Ref, KeyboardEventHandler, FormEventHandler, forwardRef } from 'react';
import { styled } from '@mui/material/styles';
import { outlinedInputClasses } from '@mui/material/OutlinedInput';
import InputAdornment from '@mui/material/InputAdornment';
import TextField from '@mui/material/TextField';
import SearchOutlinedIcon from '@mui/icons-material/SearchOutlined';

/**
 * A customized text field used for search input.
 */
const StyledTextField = styled(TextField)(({ theme: { palette } }) => ({
  [`.${outlinedInputClasses.root}`]: {
    backgroundColor: palette.background.paper
  },
  [`.${outlinedInputClasses.notchedOutline}`]: {
    display: 'none'
  }
}));


/**
 * Input properties for the SearchInput component.
 */
export type SearchInputProps = {
  id?: string;
  ref: Ref<any>;
  defaultValue: string;
  placeholder?: string;
  onKeyDown?: KeyboardEventHandler<HTMLDivElement>;
  onInput?: FormEventHandler<HTMLDivElement>;
  fullWidth?: boolean
}

/**
 * A shared search input component.
 */
const SearchInput = forwardRef<HTMLInputElement, SearchInputProps>(({
  id,
  defaultValue,
  placeholder,
  fullWidth,
  onKeyDown,
  onInput
}, ref) => {
  return (
    <StyledTextField
      type="search"
      id={id}
      inputRef={ref}
      defaultValue={defaultValue}
      onKeyDown={onKeyDown}
      onInput={onInput}
      size="small"
      fullWidth={fullWidth}
      placeholder={placeholder}
      InputProps={{
        startAdornment: (
          <InputAdornment position="start">
            <SearchOutlinedIcon />
          </InputAdornment>
        )
      }}
    />
  )
});

SearchInput.displayName = 'SearchInput';

export {
  SearchInput,
  StyledTextField
}
