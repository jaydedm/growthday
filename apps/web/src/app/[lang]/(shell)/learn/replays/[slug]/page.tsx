import { getIsSignedInServer } from '@/actions/get-is-signed-in-server';
import { DrawerLayout } from '@/components/layouts/drawer-layout';
import { PageProps } from '@/types';
import { graphqlServerClient } from '@/utils/amplify-utils-server';
import { notFound } from 'next/navigation';
import { MediaSidebar } from '../../components/media-sidebar';
import { MediaView } from '../../components/media-view';
import { GetReplayQuery } from '../../graphql/get-replay-query.generated';

export default async function ReplayPage(props: PageProps<{ slug: string }>) {
  const replaySlugId = props.params.slug;
  
  const { data: replayData } = await graphqlServerClient().graphql({
    query: GetReplayQuery,
    variables: {
      slugId: replaySlugId,
      isSignedIn: getIsSignedInServer(),
    },
  });

  const replay = replayData.searchMedia?.items[0];

  if (!replay) {
    return notFound();
  }

  return (
    <DrawerLayout open drawerContent={<MediaSidebar media={replay} />}>
      <MediaView media={replay} />
    </DrawerLayout>
  );
}
