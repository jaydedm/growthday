import { AssetType, ImageType } from '@/API';
import { PageLayout } from '@/components/layouts/page-layout';
import { Player } from '@/components/player';
import { cookiesClient } from '@/utils/amplify-utils';
import { GetMediaData, GetMediaItem, PlaybackMedia } from '../types';
import { AspectRatio } from '@/components/aspect-ratio';
import { Markdown } from '@/components/markdown';
import { Container } from '@mui/material';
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
  const backgroundImage = media.images?.items.find(
    (image) => image?.imageType === ImageType.Background
  );

  const mediaContent = media.playbackContents?.items
    ?.filter((item) => item?.assetType && item?.assetType !== AssetType.PdfUrl)
    .sort((a) =>
      a?.assetType && AssetType.AudioUrl !== a.assetType ? -1 : 1
    )?.[0];

  const mediaResources = media.playbackContents?.items?.find(
    (item) => item?.assetType && item?.assetType === AssetType.PdfUrl
  );

  let playbackMedia: PlaybackMedia | undefined;

  if (mediaContent) {
    const { data } = await cookiesClient.graphql({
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
          {playbackMedia && mediaContent?.assetType ? (
            <Player
              {...(playbackMedia as any)}
              poster={playbackMedia.poster || thumbnailImage?.url}
              assetType={mediaContent.assetType}
            />
          ) : backgroundImage ? (
            <AspectRatio>
              <Image fill src={backgroundImage.url} alt={media.title} />
            </AspectRatio>
          ) : null}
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
