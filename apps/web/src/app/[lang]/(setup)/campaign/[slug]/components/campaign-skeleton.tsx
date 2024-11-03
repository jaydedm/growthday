import facebookLogo from '@/assets/logos/facebook.webp';
import googleLogo from '@/assets/logos/google.webp';
import { AspectRatio } from '@/components/aspect-ratio';
import { Trans } from '@lingui/macro';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Divider from '@mui/material/Divider';
import FormLabel from '@mui/material/FormLabel';
import Skeleton from '@mui/material/Skeleton';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Image from 'next/image';

export function CampaignSkeleton({ isSignedIn }: { isSignedIn?: boolean }) {
  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        gap: 3,
        maxWidth: 560,
        marginX: 'auto',
        width: '100%'
      }}
    >
      <Typography variant="h6" textAlign="center">
        <Skeleton
          sx={{ display: 'inline-block', maxWidth: '100%' }}
          variant="rounded"
          width={200}
        />
      </Typography>
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          gap: 2,
          borderColor: 'divider',
          borderWidth: 1,
          borderStyle: 'solid',
          borderRadius: 2,
          p: 3
        }}
      >
        <AspectRatio
          sx={{ maxWidth: 480, margin: 'auto', width: '100%' }}
          ratio={[16, 9]}
        >
          <Skeleton sx={{ width: '100%', height: '100%' }} variant="rounded" />
        </AspectRatio>
        <Box>
          <Typography variant="body2" textAlign="center">
            <Skeleton
              sx={{ display: 'inline-block', maxWidth: '100%' }}
              variant="rounded"
              width={220}
            />
          </Typography>
          <Typography textAlign="center">
            <Skeleton
              sx={{ display: 'inline-block', maxWidth: '100%' }}
              variant="rounded"
              width={80}
            />
          </Typography>
          <Typography textAlign="center">
            <Skeleton
              sx={{ display: 'inline-block', maxWidth: '100%' }}
              variant="rounded"
              width={400}
            />
          </Typography>
        </Box>
      </Box>
      {!isSignedIn && (
        <>
          <Stack direction="row" spacing={2}>
            <Skeleton
              sx={{ borderRadius: '4rem' }}
              width="100%"
              height={42}
              variant="circular"
            />
            <Skeleton
              sx={{ borderRadius: '4rem' }}
              width="100%"
              height={42}
              variant="circular"
            />
          </Stack>
          <Box py={1.25} flex={1}>
            <Divider />
          </Box>
        </>
      )}
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          gap: 2
        }}
      >
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            gap: 0.5
          }}
        >
          <FormLabel sx={{ fontSize: '0.875rem' }}>
            <Skeleton
              sx={{ display: 'inline-block', maxWidth: '100%' }}
              variant="rounded"
              width={90}
            />
          </FormLabel>
          <Skeleton variant="rounded" width="100%" height={56} />
        </Box>
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            gap: 0.5
          }}
        >
          <FormLabel sx={{ fontSize: '0.875rem' }}>
            <Skeleton
              sx={{ display: 'inline-block', maxWidth: '100%' }}
              variant="rounded"
              width={80}
            />
          </FormLabel>
          <Skeleton variant="rounded" width="100%" height={56} />
        </Box>
      </Box>

      <Skeleton variant="rounded" width="100%" height={300} />
      <Skeleton
        variant="circular"
        width="100%"
        height={42}
        sx={{ borderRadius: '4rem' }}
      />
    </Box>
  );
}
