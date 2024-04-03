import { GridProps } from '@mui/material';
import { MediaCard, MediaCardProps } from './media-card';
import Grid from '@mui/material/Unstable_Grid2';
import { ListMediaData } from '../types';

export type MediaGridProps = {
  media: ListMediaData;
  gridProps?: GridProps;
  cardDirection?: MediaCardProps['direction'];
};

export function MediaGrid({ media, gridProps, cardDirection }: MediaGridProps) {
  return (
    <Grid container spacing={2}>
      {media?.items.map((media) => {
        if (!media) {
          return null;
        }
        return (
          <Grid
            key={media.id}
            xs={12}
            sm={6}
            md={4}
            lg={3}
            xl={12 / 5}
            {...gridProps}
          >
            <MediaCard media={media} direction={cardDirection} />
          </Grid>
        );
      })}
    </Grid>
  );
}
