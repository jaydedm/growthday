import { LayoutProps } from '@/types';
import { CardContent } from '@mui/material';
import { LogoutButton } from './components/logout-button';
import Box from '@mui/material/Box';
import { GrowthDayLogo } from '@/assets/logos/growthday';
import Card from '@mui/material/Card';
import './setup-layout.scss';

export default async function SetupLayout({ children }: LayoutProps) {
  return (
    <Box
      sx={{
        px: { xs: 0, sm: 4 },
        py: { xs: 0, sm: 1.5 },
        position: 'relative'
      }}
    >
      <Box
        sx={{
          position: 'absolute',
          top: { xs: 8, sm: 16 },
          right: { xs: 8, sm: 16 },
          zIndex: 1
        }}
      >
        <LogoutButton />
      </Box>
      <Card
        sx={{
          minHeight: { xs: '100%', sm: 'auto' },
          boxShadow: { xs: 0, sm: 1 },
          borderRadius: { xs: 0, sm: 3 },
          margin: 'auto',
          width: 780,
          maxWidth: '100%'
        }}
      >
        <CardContent
          sx={{
            display: 'flex',
            flexDirection: 'column',
            gap: { xs: 1, sm: 2 },
            '&, &:last-child': {
              p: 2
            }
          }}
        >
          <Box textAlign="center">
            <GrowthDayLogo />
          </Box>
          {children}
        </CardContent>
      </Card>
    </Box>
  );
}
