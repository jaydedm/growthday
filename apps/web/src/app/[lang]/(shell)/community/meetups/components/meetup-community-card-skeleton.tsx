import React from 'react';
import {
  Box,
  Grid,
  Skeleton,
  Divider,
  Card
} from '@mui/material';

export function MeetupCommunityCardSkeleton({ hideDivider = false }) {
  return (
    <>
      <Box py={2} px={{xs: 2, sm: 3}}>
        <Grid container spacing={2} alignItems="center">
          <Grid item xs={12} md={9}>
            {/* Date and Live badge skeleton */}
            <Box display="flex" alignItems="center" mb={1}>
              <Skeleton
                variant="rectangular"
                width={40}
                height={20}
                sx={{ mr: 1, borderRadius: 1 }}
              />
              <Skeleton variant="text" width="60%" />
            </Box>

            {/* Title skeleton */}
            <Skeleton
              variant="text"
              width="80%"
              sx={{ mt: 1, mb: 2 }}
              height={32}
            />

            {/* Author and RSVP section */}
            <Grid
              container
              alignItems="center"
              justifyContent="space-between"
              spacing={2}
            >
              <Grid item xs={12} sm="auto">
                <Box display="flex" alignItems="center" gap={1}>
                  <Skeleton variant="circular" width={24} height={24} />
                  <Skeleton variant="text" width={100} />
                </Box>
              </Grid>
              <Grid item xs={12} sm="auto">
                <Box display="flex" alignItems="center" gap={2}>
                  <Skeleton variant="text" width={50} />
                  <Skeleton
                    variant="rectangular"
                    width={70}
                    height={20}
                    sx={{ borderRadius: 1 }}
                  />
                </Box>
              </Grid>
            </Grid>
          </Grid>

          {/* Thumbnail skeleton */}
          <Grid item xs={12} md={3}>
            <Box position="relative">
              <Skeleton
                variant="rectangular"
                width="100%"
                sx={{
                  paddingTop: '56.25%', // 16:9 Aspect Ratio
                  borderRadius: 1
                }}
              />
            </Box>
          </Grid>
        </Grid>
      </Box>
      {!hideDivider && <Divider />}
    </>
  );
}

export function MeetupCommunityCardListSkeleton({ count = 3 }) {
  return (
    <Card>
      {new Array(count).fill(null).map((_, index) => (
        <MeetupCommunityCardSkeleton
          key={index}
          hideDivider={index === count - 1}
        />
      ))}
    </Card>
  );
}
