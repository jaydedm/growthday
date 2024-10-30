import { AspectRatio } from '@/components/aspect-ratio';
import {
  Box,
  Card,
  CardContent,
  Divider,
  Skeleton,
  Stack,
  Typography
} from '@mui/material';
import React from 'react';

interface CommunitySkeletonFeedListProps {
  itemCount?: number;
}

export const CommunitySkeletonFeedList: React.FC<
  CommunitySkeletonFeedListProps
> = ({ itemCount = 6 }) => {
  return (
    <Stack py={1} spacing={3} direction="column">
      {[...Array(itemCount)].map((_, index) => (
        <Card key={index} elevation={1}>
          <CardContent sx={{ p: 1 }}>
            {/** Header */}
            <Stack
              spacing={2}
              direction="row"
              alignItems="center"
              justifyContent="space-between"
              sx={{ padding: 2 }}
            >
              <Stack direction="row" alignItems="center">
                <Skeleton variant="circular" width={40} height={40} />
                <Typography variant="h4">
                  <Skeleton variant="text" width={250} />
                </Typography>
                <Typography
                  variant="body2"
                  sx={{ display: { xs: 'inline-block', md: 'none' } }}
                >
                  <Skeleton variant="text" width={70} />
                </Typography>
              </Stack>
              {/** The time of the comment is right aligned in desktop mode */}
              <Typography
                variant="body2"
                sx={{ display: { xs: 'none', md: 'inline-block' } }}
              >
                <Skeleton variant="text" width={70} />
              </Typography>
            </Stack>
            {/** Entity Info Area */}
            <Box p={2} border={1} borderRadius={2} borderColor="grey.300">
              <Stack spacing={0} direction="row">
                <AspectRatio
                  sx={{
                    width: { xs: 160, md: 296 },
                    flexShrink: 0
                  }}
                >
                  <Skeleton
                    variant="rectangular"
                    width="100%"
                    height="100%"
                    sx={{
                      position: 'absolute',
                      top: 0,
                      left: 0,
                      zIndex: 1,
                      borderRadius: 1
                    }}
                  />
                </AspectRatio>
                <Stack flex={1} spacing={0} direction="column" p={2}>
                  <Typography variant="h6">
                    <Skeleton variant="text" width="70%" />
                  </Typography>
                  <Typography variant="body2">
                    <Skeleton variant="text" width="100%" />
                    <Skeleton variant="text" width="100%" />
                    <Skeleton variant="text" width="100%" />
                    <Skeleton variant="text" width="100%" />
                  </Typography>
                </Stack>
              </Stack>
            </Box>

            {/** Fake Comment */}
            <Typography variant="body2" sx={{ marginBottom: 1 }} p={2}>
              <Skeleton variant="text" width="100%" />
              <Skeleton variant="text" width="100%" />
              <Skeleton variant="text" width="+70%" />
            </Typography>

            {/** Post Actions Area */}
            <Divider />
            <Stack
              direction="row"
              spacing={2}
              alignItems="center"
              justifyContent="space-evenly"
              p={1}
            >
              <Skeleton variant="rectangular" width={90} height={36} />
              <Skeleton variant="rectangular" width={125} height={36} />
              <Skeleton variant="rectangular" width={125} height={36} />
            </Stack>
          </CardContent>
        </Card>
      ))}
    </Stack>
  );
};

export default CommunitySkeletonFeedList;
