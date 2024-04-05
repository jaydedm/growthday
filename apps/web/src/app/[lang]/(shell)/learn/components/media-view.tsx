import { getIsSignedInServer } from '@/actions/get-is-signed-in-server';
import { AssetType, ImageType } from '@/API';
import { PageLayout } from '@/components/layouts/page-layout';
import { Player } from '@/components/player';
import { RestrictAuthenticated } from '@/components/restrict-authenticated';
import { graphqlServerClient } from '@/utils/amplify-utils-server';
import { Trans } from '@lingui/macro';
import { GetMediaData, GetMediaItem, PlaybackMedia } from '../types';
import { AspectRatio } from '@/components/aspect-ratio';
import { Markdown } from '@/components/markdown';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Image from 'next/image';
import { BackLink } from '@/components/back-link';
import { GetPlaybackMediaQuery } from '../graphql/get-playback-media-query.generated';

export type MediaViewProps = {
  parentMedia?: GetMediaData;
  media: GetMediaItem;
};

export async function MediaView({ parentMedia, media }: MediaViewProps) {
  const thumbnailImage = media.images?.items.find(
    (image) => image?.imageType === ImageType.Thumbnail
  );
  const backgroundImage =
    media.images?.items.find(
      (image) => image?.imageType === ImageType.Background
    ) || thumbnailImage;

  const mediaContent = media.playbackContents?.items
    ?.filter((item) => item?.assetType && item?.assetType !== AssetType.PdfUrl)
    .sort((a) =>
      a?.assetType && AssetType.AudioUrl !== a.assetType ? -1 : 1
    )?.[0];

  const mediaResources = media.playbackContents?.items?.find(
    (item) => item?.assetType && item?.assetType === AssetType.PdfUrl
  );

  let playbackMedia: PlaybackMedia | undefined;

  const isSignedIn = getIsSignedInServer();

  if (mediaContent && isSignedIn) {
    const { data } = await graphqlServerClient().graphql({
      query: GetPlaybackMediaQuery,
      variables: {
        input: mediaContent,
      },
    });
    if (data.getPlaybackMedia) {
      playbackMedia = data.getPlaybackMedia;
    }
  }

  return (
    <PageLayout>
      <Stack spacing={2} direction="column">
        <div>
          <BackLink href="/learn" />
        </div>
        {parentMedia && (
          <Typography fontWeight={500} variant="h5" component="h1">
            {parentMedia?.title}
          </Typography>
        )}
        <Card>
          <AspectRatio>
            <RestrictAuthenticated
              buttonText={
                <Trans id="restrict.loginToWatch">Login to watch</Trans>
              }
            >
              {isSignedIn && playbackMedia && mediaContent?.assetType ? (
                <Player
                  {...(playbackMedia as any)}
                  poster={playbackMedia.poster || thumbnailImage?.url}
                  assetType={mediaContent.assetType}
                />
              ) : backgroundImage ? (
                <Image
                  fill
                  style={{ objectFit: 'contain' }}
                  src={backgroundImage.url}
                  alt={media.title}
                />
              ) : null}
            </RestrictAuthenticated>
          </AspectRatio>
          <CardContent>
            <Typography
              gutterBottom
              fontWeight={500}
              variant="h5"
              component="h2"
            >
              {media.title}
            </Typography>
            <Markdown color="text.secondary">{media.description}</Markdown>
          </CardContent>
        </Card>
      </Stack>
    </PageLayout>
  );
}
