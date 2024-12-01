import { getI18nServer } from '@/i18n/server/i18n-server';
import { PageProps } from '@/types';
import Box from '@mui/material/Box';
import { Metadata } from 'next';
import { getTeam } from './api/read/read-server';
import { getServerQueryClient } from '@/libs/react-query/server';
import { HydrationBoundary, dehydrate } from '@tanstack/react-query';
import { ManageTeam } from './components/manage-teams/manage-team';
import { BuyTeams } from './components/buy-teams/buy-teams';

export async function generateMetadata({
  params
}: PageProps): Promise<Metadata> {
  const i18n = await getI18nServer(params.lang);
  const title = i18n.t({
    id: 'settings.teams.meta.title',
    message: 'Teams | GrowthDay Personal Development'
  });
  return { title };
}

export default async function TeamsPage({ params }: PageProps) {
  // Set up server i18n instance to use translation
  await getI18nServer(params.lang);

  const team = await getTeam();

  return (
    <HydrationBoundary state={dehydrate(getServerQueryClient())}>
      <Box>{!team ? <ManageTeam teamId={team.id} /> : <BuyTeams />}</Box>
    </HydrationBoundary>
  );
}
