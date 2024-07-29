import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Divider from '@mui/material/Divider';
import Skeleton from '@mui/material/Skeleton';
import Stack from '@mui/material/Stack';

/**
 * Renders a skeleton loader for the Journal component.
 *
 * This component displays a placeholder skeleton UI while the actual content is loading. It uses the Material-UI
 * Card, CardContent, Stack, Typography, Divider, and Skeleton components to create a responsive layout that
 * adapts to different screen sizes.
 *
 * @example
 * ```tsx
 * import { JournalSkeleton } from './journal-skeleton';
 *
 * function App() {
 *   return (
 *     <div>
 *       <JournalSkeleton />
 *     </div>
 *   );
 * }
 *
 * export default App;
 * ```
 *
 * @returns A JSX element representing the skeleton loader.
 */
export function JournalSkeleton() {
  return (
    <Card>
      <CardContent>
        <Stack direction={{ xs: 'column', md: 'row' }} spacing={2}>
          <Stack spacing={0} direction={{ xs: 'row', md: 'column' }} width={72}>
            <Skeleton
              animation="wave"
              sx={{ fontSize: '0.875rem' }}
              width="100%"
            />
            <Skeleton
              animation="wave"
              sx={{
                fontSize: '0.875rem',
                display: { xs: 'none', md: 'inline-flex' }
              }}
              width="100%"
            />
          </Stack>
          <Divider
            sx={{ display: { xs: 'none', md: 'flex' } }}
            orientation="vertical"
            flexItem
          />
          <Divider
            sx={{ display: { xs: 'flex', md: 'none' } }}
            orientation="horizontal"
            flexItem
          />
          <Stack flex={1} spacing={3} direction="column">
            <Stack width={120} direction="column">
              <Skeleton animation="wave" sx={{ fontSize: '1.5rem' }} />
            </Stack>
            <div>
              <Skeleton
                animation="wave"
                sx={{ fontSize: '0.875rem' }}
                width="100%"
              />
              <Skeleton
                animation="wave"
                sx={{ fontSize: '0.875rem' }}
                width="100%"
              />
              <Skeleton
                animation="wave"
                sx={{ fontSize: '0.875rem' }}
                width="100%"
              />
              <Skeleton
                animation="wave"
                sx={{ fontSize: '0.875rem' }}
                width="80%"
              />
            </div>
          </Stack>
        </Stack>
      </CardContent>
    </Card>
  );
}
