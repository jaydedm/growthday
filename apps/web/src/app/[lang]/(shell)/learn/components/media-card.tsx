import { ListMediaItem } from '../types';
import { AspectRatio } from '@/components/aspect-ratio';
import { TypographyEllipsis } from '@/components/typography-ellipsis';
import { Trans } from '@lingui/macro';
import PlayCircleRoundedIcon from '@mui/icons-material/PlayCircleRounded';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardActionArea from '@mui/material/CardActionArea';
import CardActions from '@mui/material/CardActions';
import CardContent from '@mui/material/CardContent';
import Image from 'next/image';

export type MediaCardProps = {
  path: string;
  media: ListMediaItem;
};

export function MediaCard({ media, path }: MediaCardProps) {
  const mediaImage = media.images?.items[0];
  return (
    <Card>
      <CardActionArea href={`${path}/${media.slugId}`}>
        {mediaImage && (
          <AspectRatio>
            <Image src={mediaImage.url} fill alt={media.title} />
          </AspectRatio>
        )}
        <CardContent sx={{ minHeight: 132, pb: 0.5 }}>
          <TypographyEllipsis rows={2} gutterBottom variant="h6">
            {media.title}
          </TypographyEllipsis>
          <TypographyEllipsis rows={2} variant="body2" color="text.secondary">
            {media.description}
          </TypographyEllipsis>
        </CardContent>
        <CardActions>
          <Button
            startIcon={<PlayCircleRoundedIcon />}
            size="small"
            variant="text"
          >
            <Trans id="learn.watchNow">Watch Now</Trans>
          </Button>
        </CardActions>
      </CardActionArea>
    </Card>
  );
}
