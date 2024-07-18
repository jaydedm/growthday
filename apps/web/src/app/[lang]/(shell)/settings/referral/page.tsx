import { getReferralProfile } from './api/get-server';
import { dehydrate, HydrationBoundary } from '@tanstack/react-query';
import { getServerQueryClient } from '@/utils/react-query-server';
import Stack from '@mui/material/Stack';

import { ReferralHeader } from './components/header';
import { ReferralSteps } from './components/referral-steps';
import { ReferralGuidelines } from './components/guidelines';

export default async function ReferralPage() {
  await getReferralProfile();
  return (
    <HydrationBoundary state={dehydrate(getServerQueryClient())}>
      <Stack spacing={3} direction="column">
        <ReferralHeader />
        <ReferralSteps />
        <ReferralGuidelines />
      </Stack>
    </HydrationBoundary>
  );
}
