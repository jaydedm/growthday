import { AssetType, ImageType } from '@/API';
import { MediaPlayback } from './media-playback';
import { PageLayout } from '@/components/layouts/page-layout';
import { RestrictAuthenticated } from '@/components/restrict-authenticated';
import { Trans } from '@lingui/macro';
import { GetEntityParentItem, GetEntityItem } from '../types';
import { AspectRatio } from '@/components/aspect-ratio';
import { Markdown } from '@/components/markdown';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { BackLink } from '@/components/back-link';

export type MediaViewProps = {
  parentMedia?: GetEntityParentItem;
  media: GetEntityItem;
};

export async function MediaView({ parentMedia, media }: MediaViewProps) {
  const thumbnailImage = media.images?.items.find(
    (image: any) => image?.imageType === ImageType.Thumbnail
  );

  const mediaContent = media.playbackContents?.items
    ?.filter(
      (item: any) => item?.assetType && item?.assetType !== AssetType.PdfUrl
    )
    .sort((a: any) =>
      a?.assetType && AssetType.AudioUrl !== a.assetType ? -1 : 1
    )?.[0];

  const mediaResources = media.playbackContents?.items?.find(
    (item: any) => item?.assetType && item?.assetType === AssetType.PdfUrl
  );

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
          {mediaContent?.assetType && mediaContent?.locator && (
            <AspectRatio>
              <RestrictAuthenticated
                buttonText={
                  <Trans id="restrict.loginToWatch">Login to watch</Trans>
                }
              >
                <MediaPlayback
                  poster={thumbnailImage?.url}
                  assetType={mediaContent.assetType}
                  locator={mediaContent.locator}
                />
              </RestrictAuthenticated>
            </AspectRatio>
          )}
          <CardContent>
            <Typography
              gutterBottom
              fontWeight={500}
              variant="h6"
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
