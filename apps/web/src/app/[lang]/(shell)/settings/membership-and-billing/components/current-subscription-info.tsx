import { Box } from '@mui/material';
import Skeleton from '@mui/material/Skeleton';
import Typography from '@mui/material/Typography';
import { Suspense } from 'react';
import { CurrentSubscriptionInfoContent } from './current-subscription-info-content';

function CurrentSubscriptionSkeleton() {
  return (
    <Box
      display="flex"
      alignItems="center"
      justifyContent="space-between"
      flexWrap="wrap"
      bgcolor="background.default"
      borderRadius={1}
      padding={2}
      gap={{ xs: 1, sm: 2, md: 3 }}
    >
      <Box minWidth="33%">
        <Typography gutterBottom variant="body2" color="text.secondary">
          <Skeleton width="40%" />
        </Typography>
        <Typography variant="h5" fontWeight={600}>
          <Skeleton />
        </Typography>
      </Box>
      <Box minWidth="20%">
        <Typography
          whiteSpace="nowrap"
          gutterBottom
          variant="body2"
          color="text.secondary"
        >
          <Skeleton width="50%" />
        </Typography>
        <Typography variant="h5" fontWeight={600}>
          <Skeleton />
        </Typography>
      </Box>
      <Box minWidth="33%">
        <Typography gutterBottom variant="body2" color="text.secondary">
          <Skeleton width="50%" />
        </Typography>
        <Typography variant="h5" fontWeight={600}>
          <Skeleton />
        </Typography>
      </Box>
    </Box>
  );
}

export function CurrentSubscriptionInfo() {
  return (
    <Suspense fallback={<CurrentSubscriptionSkeleton />}>
      <CurrentSubscriptionInfoContent />
    </Suspense>
  );
}
