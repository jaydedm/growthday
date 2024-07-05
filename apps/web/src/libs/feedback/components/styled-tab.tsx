import TabList from '@mui/lab/TabList';
import { styled } from '@mui/material/styles';
import Tab, { tabClasses } from '@mui/material/Tab';
import { tabsClasses } from '@mui/material/Tabs';

export const StyledTab = styled(Tab)(({ theme }) => ({
  [`&.${tabClasses.root}`]: {
    justifyContent: 'flex-start',
    textAlign: 'left',
    color: theme.palette.text.primary,
    borderRadius: theme.shape.borderRadius,
    padding: 12,
    backgroundColor:
      theme.palette.mode === 'light'
        ? theme.palette.grey[300]
        : theme.palette.grey[900],

    [theme.breakpoints.up('md')]: {
      '&:not(:last-child)': {
        marginBottom: theme.spacing(1),
      },
    },

    [theme.breakpoints.down('md')]: {
      textAlign: 'center',
      '&:not(:last-child)': {
        marginRight: theme.spacing(1),
      },
    },
  },
  [`&.${tabClasses.selected}`]: {
    boxShadow: `0 0 0 1.5px ${theme.palette.secondary.main} inset`,
    color: theme.palette.text.primary,
    backgroundColor:
      theme.palette.mode === 'light'
        ? theme.palette.background.paper
        : theme.palette.grey[800],
  },
}));

export const StyledTabList = styled(TabList)({
  [`& .${tabsClasses.indicator}`]: {
    display: 'none',
  },
});
