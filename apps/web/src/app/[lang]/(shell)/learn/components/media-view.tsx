import { AssetType, ImageType } from '@/API';
import { filterEntityRelationship } from '../utils/filter-entity-relationship';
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
import Image from 'next/image';

export type MediaViewProps = {
  parentEntity?: GetEntityParentItem;
  entity: GetEntityItem;
};

export async function MediaView({ parentEntity, entity }: MediaViewProps) {
  const backgroundImage = entity.images?.items.find(
    (image) => image?.imageType === ImageType.Background
  );
  const thumbnailImage =
    entity.images?.items.find(
      (image: any) => image?.imageType === ImageType.Thumbnail
    ) || backgroundImage;

  const mediaContent = entity.playbackContents?.items
    ?.filter(
      (item: any) => item?.assetType && item?.assetType !== AssetType.PdfUrl
    )
    .sort((a: any) =>
      a?.assetType && AssetType.AudioUrl !== a.assetType ? -1 : 1
    )?.[0];

  const mediaResources = entity.playbackContents?.items?.find(
    (item: any) => item?.assetType && item?.assetType === AssetType.PdfUrl
  );

  const childrenEntityIds = filterEntityRelationship(parentEntity, {
    withoutChildren: true,
  }).map((item) => item.id);

  return (
    <PageLayout>
      <Stack spacing={2} direction="column">
        <div>
          <BackLink href="/learn" />
        </div>
        {parentEntity && (
          <Typography fontWeight={500} variant="h5" component="h1">
            {parentEntity?.title}
          </Typography>
        )}
        <Card sx={{ overflow: 'visible' }}>
          {mediaContent?.assetType && mediaContent?.locator && (
            <AspectRatio
              disabled={mediaContent.assetType === AssetType.AudioUrl}
            >
              <RestrictAuthenticated
                fallback={
                  thumbnailImage?.url && (
                    <Image fill alt={entity.title} src={thumbnailImage.url} />
                  )
                }
                buttonText={
                  <Trans id="restrict.loginToWatch">Login to watch</Trans>
                }
              >
                <MediaPlayback
                  title={entity.title}
                  subtitle={parentEntity?.title}
                  poster={thumbnailImage?.url}
                  assetType={mediaContent.assetType}
                  locator={mediaContent.locator}
                  parentEntityId={parentEntity?.id}
                  childrenEntityIds={childrenEntityIds}
                  entityId={entity.id}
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
              {entity.title}
            </Typography>
            <Markdown color="text.secondary">{entity.description}</Markdown>
          </CardContent>
        </Card>
      </Stack>
    </PageLayout>
  );
}
