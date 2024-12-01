import { Suspense } from 'react';
import { streamTeamOffering } from '../../api/read/read-server';
import { BuyTeamsContent } from './buy-teams-content';
import { BuyTeamsForm } from './buy-teams-form';
import { Container } from '@mui/material';
import { streamPaymentMethod } from '@/api/payments/read-server';
import { BuyTeamsContentSkeleton } from './buy-teams-skeleton';
import { getServerQueryClient } from '@/libs/react-query/server';
import { HydrationBoundary, dehydrate } from '@tanstack/react-query';

export async function BuyTeams() {
  await Promise.all([streamTeamOffering(), streamPaymentMethod()]);
  const queryClient = getServerQueryClient();

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <Container
        sx={{
          p: {
            xs: 0 // specificity
          }
        }}
        maxWidth="sm"
      >
        <Suspense fallback={<BuyTeamsContentSkeleton />}>
          <BuyTeamsContent />
        </Suspense>
        <BuyTeamsForm />
      </Container>
    </HydrationBoundary>
  );
}
