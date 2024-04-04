import { DrawerLayout } from '@/components/layouts/drawer-layout';
import { PageProps } from '@/types';
import { cookiesClient } from '@/utils/amplify-utils';
import { notFound } from 'next/navigation';
import { MediaSidebar } from '../../components/media-sidebar';
import { MediaView } from '../../components/media-view';
import { GetReplayQuery } from '../../graphql/get-replay-query.generated';

export default async function ReplayPage(props: PageProps<{ slug: string }>) {
  const replaySlugId = props.params.slug;
  const { data } = await cookiesClient.graphql({
    query: GetReplayQuery,
    variables: {
      slugId: replaySlugId,
    },
  });

  const replay = data.searchMedia?.items[0];

  if (!replay) {
    return notFound();
  }

  return (
    <DrawerLayout open drawerContent={<MediaSidebar media={replay} />}>
      <MediaView media={replay} />
    </DrawerLayout>
  );
}
