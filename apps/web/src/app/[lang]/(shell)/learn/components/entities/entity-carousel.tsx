import { ListEntityItem } from '@/api/entities/types';
import { Carousel, CarouselProps } from '@/components/carousel';
import { Trans } from '@lingui/macro';
import Box from '@mui/material/Box';
import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { ComponentType, ReactElement } from 'react';
import { EntityCard } from './entity-card';

export type EntityCarouselProps<T = ListEntityItem> = {
  title: ReactElement;
  path?: string;
  items?: T[];
  Component?: ComponentType<{ entity: T }>;
  CarouselProps?: CarouselProps;
};

export function EntityCarousel<T = ListEntityItem>({
  title,
  items,
  path,
  Component = EntityCard as ComponentType<{ entity: T }>,
  CarouselProps
}: EntityCarouselProps<T>) {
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
          <Box key={(item as any).slugId} p={1}>
            <Component entity={item} />
          </Box>
        ))}
      </Carousel>
    </Stack>
  );
}
