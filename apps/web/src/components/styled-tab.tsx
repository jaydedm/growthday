import TabList from '@mui/lab/TabList';
import { styled } from '@mui/material/styles';
import Tab, { tabClasses } from '@mui/material/Tab';
import Tabs, { tabsClasses } from '@mui/material/Tabs';
/**
 * A styled version of the Material-UI `Tab` component.
 *
 * This component customizes the appearance of the `Tab` component using the Material-UI `styled` API.
 * It applies various theme-based styles such as colors, background, border radius, box shadow, and padding.
 * Additionally, it customizes the appearance when the tab is selected.
 *
 * @example
 * ```tsx
 * import { StyledTab, StyledTabs } from './styled-tab';
 * import { Box } from '@mui/material';
 * import { Home, Settings } from '@mui/icons-material';
 *
 * function App() {
 *   const [value, setValue] = React.useState(0);
 *
 *   const handleChange = (event: React.SyntheticEvent, newValue: number) => {
 *     setValue(newValue);
 *   };
 *
 *   return (
 *     <Box sx={{ width: '100%' }}>
 *       <StyledTabs value={value} onChange={handleChange}>
 *         <StyledTab icon={<Home />} label="Home" />
 *         <StyledTab icon={<Settings />} label="Settings" />
 *       </StyledTabs>
 *     </Box>
 *   );
 * }
 *
 * export default App;
 * ```
 *
 * @returns A styled `Tab` component.
 */
export const StyledTab = styled(Tab)(
  ({
    theme: { palette, shape, shadows, overlays, spacing },
    color = 'primary'
  }) => ({
    color: palette.text.primary,
    backgroundColor: palette.background.paper,
    borderRadius: shape.borderRadius * 1.5,
    boxShadow: shadows[1],
    backgroundImage: overlays[1],
    minWidth: 0,
    minHeight: 0,
    padding: spacing(1, 1.5),

    [`&.${tabClasses.selected}`]: {
      color: (palette as any)[color].contrastText,
      backgroundColor: (palette as any)[color].main,

      'svg > path': {
        fill: (palette as any)[color].contrastText
      }
    }
  })
);

/**
 * A styled version of the Material-UI `Tabs` component.
 *
 * This component customizes the appearance of the `Tabs` component using the Material-UI `styled` API.
 * It adjusts the gap between the tabs and hides the indicator.
 *
 * @example
 * ```tsx
 * import { StyledTab, StyledTabs } from './styled-tab';
 * import { Box } from '@mui/material';
 * import { Home, Settings } from '@mui/icons-material';
 *
 * function App() {
 *   const [value, setValue] = React.useState(0);
 *
 *   const handleChange = (event: React.SyntheticEvent, newValue: number) => {
 *     setValue(newValue);
 *   };
 *
 *   return (
 *     <Box sx={{ width: '100%' }}>
 *       <StyledTabs value={value} onChange={handleChange}>
 *         <StyledTab icon={<Home />} label="Home" />
 *         <StyledTab icon={<Settings />} label="Settings" />
 *       </StyledTabs>
 *     </Box>
 *   );
 * }
 *
 * export default App;
 * ```
 *
 * @returns A styled `Tabs` component.
 */
export const StyledTabs = styled(Tabs)(({ theme: { spacing } }) => ({
  [`&.${tabsClasses.root}`]: {
    minHeight: 0
  },
  [`.${tabsClasses.scroller}`]: {
    display: 'inline-flex'
  },
  [`.${tabsClasses.flexContainer}`]: {
    gap: spacing(1.5)
  },
  [`.${tabsClasses.indicator}`]: {
    display: 'none'
  },
  '& .hidden': {
    background: 'inherit !important'
  }
}));

/**
 * A styled version of the Material-UI `TabList` component.
 *
 * This component customizes the appearance of the `TabList` component using the Material-UI `styled` API.
 * It adjusts the gap between the tabs and hides the indicator.
 *
 * @example
 * ```tsx
 * import { StyledTab, StyledTabList } from './styled-tab';
 * import { Box } from '@mui/material';
 * import { Home, Settings } from '@mui/icons-material';
 *
 * function App() {
 *   const [value, setValue] = React.useState(0);
 *
 *   const handleChange = (event: React.SyntheticEvent, newValue: number) => {
 *     setValue(newValue);
 *   };
 *
 *   return (
 *     <Box sx={{ width: '100%' }}>
 *       <StyledTabList onChange={handleChange}>
 *         <StyledTab icon={<Home />} label="Home" />
 *         <StyledTab icon={<Settings />} label="Settings" />
 *       </StyledTabList>
 *     </Box>
 *   );
 * }
 *
 * export default App;
 * ```
 *
 * @returns A styled `TabList` component.
 */
export const StyledTabList = styled(TabList)(({ theme: { spacing } }) => ({
  [`&.${tabsClasses.root}`]: {
    minHeight: 0
  },
  [`.${tabsClasses.scroller}`]: {
    display: 'inline-flex'
  },
  [`.${tabsClasses.flexContainer}`]: {
    gap: spacing(1.5)
  },
  [`.${tabsClasses.indicator}`]: {
    display: 'none'
  }
}));
