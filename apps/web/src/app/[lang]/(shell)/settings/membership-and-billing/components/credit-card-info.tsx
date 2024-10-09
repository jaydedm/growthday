import { Box, Button, Skeleton, Stack } from '@mui/material';
import Typography from '@mui/material/Typography';
import { Suspense } from 'react';
import { CreditCardInfoContent } from './credit-card-info-content';

function CreditCardInfoSkeleton() {
  return (
    <>
      <Stack alignItems="center" spacing={2}>
        <Skeleton
          variant="rounded"
          sx={{ borderRadius: 0.5 }}
          height={26}
          width={40}
        />
        <Typography fontWeight={500}>
          <Skeleton width={160} />
        </Typography>
      </Stack>
      <Stack flexGrow={1} alignItems="center">
        <Typography fontWeight={500}>
          <Skeleton width={120} />
        </Typography>
      </Stack>
      <Button disabled variant="text">
        <Skeleton width={80} />
      </Button>
    </>
  );
}

export function CreditCardInfo() {
  return (
    <Box
      display="flex"
      alignItems="center"
      flexWrap="wrap"
      bgcolor="background.default"
      borderRadius={1}
      padding={2}
      gap={{ xs: 1, sm: 2, md: 3, lg: 4 }}
    >
      <Suspense fallback={<CreditCardInfoSkeleton />}>
        <CreditCardInfoContent />
      </Suspense>
    </Box>
  );
}
