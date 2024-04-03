import { GetMediaData, GetMediaItem } from '../types';
import { AspectRatio } from '@/components/aspect-ratio';
import { Markdown } from '@/components/markdown';
import { Container } from '@mui/material';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Image from 'next/image';
import { BackLink } from '@/components/back-link';

export type MediaViewProps = {
  parentMedia?: GetMediaData;
  media: GetMediaItem;
};

export function MediaView({ parentMedia, media }: MediaViewProps) {
  const mediaImage = media.images?.items[0];
  return (
    <Container>
      <Stack spacing={2} direction="column" p={3}>
        <div>
          <BackLink href="/learn" />
        </div>
        {parentMedia && (
          <Typography fontWeight={500} variant="h5" component="h1">
            {parentMedia?.title}
          </Typography>
        )}
        <Card>
          {mediaImage && (
            <AspectRatio>
              <Image fill src={mediaImage.url} alt={media.title} />
            </AspectRatio>
          )}
          <CardContent>
            <Typography
              gutterBottom
              fontWeight={500}
              variant="h5"
              component="h2"
            >
              {media.title}
            </Typography>
            <Markdown>{media.description}</Markdown>
          </CardContent>
        </Card>
      </Stack>
    </Container>
  );
}
