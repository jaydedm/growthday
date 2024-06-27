import { Theme } from "@mui/material/styles";

export const pageContainerStyles = (theme: Theme) => ({
  padding: '2rem 8rem',
  [theme.breakpoints.down('md')]: {
    padding: '2rem 2rem',
  }
});

export const pageTitleStyles = { fontSize: '2rem', fontWeight: 600 };

export const lifescoresPaperContainerStyles = {
  backgroundColor: 'background.paper',
  borderRadius: '16px',
  marginTop: '1rem',
  padding: '0.5rem',
};
