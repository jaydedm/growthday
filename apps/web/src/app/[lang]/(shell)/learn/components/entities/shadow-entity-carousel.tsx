'use client';

import { Stack, Typography, useMediaQuery, useTheme } from '@mui/material';
import Box from '@mui/material/Box';
import Grid from '@mui/material/Grid';
import Skeleton from '@mui/material/Skeleton';
import { ReactElement } from 'react';

export type SkeletonEntityCarouselProps = {
  title: ReactElement;
  rows: number;
};

export function SkeletonEntityCarousel({
  title,
  rows = 1
}: SkeletonEntityCarouselProps) {
  const theme = useTheme();
  const isXs = useMediaQuery(theme.breakpoints.down('sm'));
  const isSm = useMediaQuery(theme.breakpoints.between('sm', 'md'));
  const isMd = useMediaQuery(theme.breakpoints.between('md', 'lg'));

  const columnCount = (isXs ? 1 : isSm ? 2 : isMd ? 3 : 4) * rows;

  const gridColumns = Array.from({ length: columnCount }).map((_, idx) => (
    <Grid item key={idx} xs={12} sm={6} md={4} lg={3} sx={{ px: '7px' }}>
      <div style={{ position: 'relative', width: '100%', paddingTop: '58%' }}>
        <Skeleton
          variant="rectangular"
          width="100%"
          height="100%"
          style={{ position: 'absolute', top: 0, left: 0 }}
        />
      </div>
    </Grid>
  ));

  return (
    <Stack position="relative" spacing={2} direction="column">
      <Typography variant="h5">{title}</Typography>

      <Box>
        <Grid container rowGap={2}>
          {gridColumns}
        </Grid>
      </Box>
    </Stack>
  );
}
