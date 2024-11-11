import { AspectRatio } from '@/components/aspect-ratio';
import Box from '@mui/material/Box';
import Skeleton from '@mui/material/Skeleton';
import Typography from '@mui/material/Typography';

export function CampaignUpsellSkeleton() {
  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        gap: { xs: 1.5, sm: 2, md: 3 },
        maxWidth: 560,
        marginX: 'auto',
        width: '100%',
        pb: 4
      }}
    >
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          gap: { xs: 1.5, sm: 2 },
          borderColor: 'divider',
          borderWidth: 1,
          borderStyle: 'solid',
          borderRadius: 2,
          p: { xs: 1.5, sm: 2, md: 3 }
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

      <Skeleton variant="rounded" width="100%" height={300} />
      <Skeleton
        variant="circular"
        width="100%"
        height={42}
        sx={{ borderRadius: '4rem' }}
      />
      <Skeleton
        variant="circular"
        width="100%"
        height={42}
        sx={{ borderRadius: '4rem' }}
      />
    </Box>
  );
}
