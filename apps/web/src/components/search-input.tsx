import { styled } from '@mui/material/styles';
import { outlinedInputClasses } from '@mui/material/OutlinedInput';
import InputAdornment from '@mui/material/InputAdornment';
import TextField from '@mui/material/TextField';
import { SearchOutlined } from '@mui/icons-material';

/**
 * A customized search input.
 */
export const SearchInput = styled(TextField)(({ theme: { palette } }) => ({
  [`.${outlinedInputClasses.root}`]: {
    backgroundColor: palette.background.paper
  },
  [`.${outlinedInputClasses.notchedOutline}`]: {
    display: 'none'
  }
}));

/**
 * A search icon adornment used by the search input.
 */
export const SearchAdornment = (
  <InputAdornment position="start">
    <SearchOutlined />
  </InputAdornment>
);

