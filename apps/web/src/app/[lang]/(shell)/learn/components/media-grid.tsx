import { MediaCard } from './media-card';
import Grid from '@mui/material/Unstable_Grid2';
import { ListMediaData } from '../types';

export type MediaGridProps = {
  path: string;
  media: ListMediaData;
};

export function MediaGrid({ media, path }: MediaGridProps) {
  return (
    <Grid container spacing={2}>
      {media?.items.map((media) => {
        if (!media) {
          return null;
        }
        return (
          <Grid key={media.id} xs={12} sm={6} md={4} lg={3} xl={12 / 5}>
            <MediaCard media={media} path={path} />
          </Grid>
        );
      })}
    </Grid>
  );
}
