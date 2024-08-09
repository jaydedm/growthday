import { ListEntityItem } from '@/api/entities/types';
import { EntityCard, EntityCardProps } from '../cards/entity-card';
import { Carousel, CarouselProps } from '@/components/carousel';
import { Trans } from '@lingui/macro';
import Box from '@mui/material/Box';
import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { ComponentType, ReactElement } from 'react';

export type EntityCarouselProps = {
  title: ReactElement;
  path?: string;
  items?: ListEntityItem[];
  Component?: ComponentType<EntityCardProps>;
  CarouselProps?: CarouselProps;
};

export function EntityCarousel({
  title,
  items,
  path,
  Component = EntityCard,
  CarouselProps
}: EntityCarouselProps) {
  if (!items?.length) {
    return null;
  }
  return (
    <Stack position="relative" spacing={2} direction="column">
      <Typography variant="h5">{title}</Typography>
      {path && (
        <Link
          sx={{
            position: 'absolute',
            top: -9,
            right: 92
          }}
          href={path}
        >
          <Trans id="learn.viewAll">View All</Trans>
        </Link>
      )}
      <Carousel {...CarouselProps}>
        {items.map((item) => (
          <Box key={item.slugId} p={1}>
            <Component entity={item} />
          </Box>
        ))}
      </Carousel>
    </Stack>
  );
}
