'use client';
import { AspectRatio } from '@/components/aspect-ratio';
import { Skeleton } from '@mui/material';

export function GiftSubscriptionHeaderLoading() {
 return  <AspectRatio ratio={[976, 318]}>
 <Skeleton variant="rectangular" height="100%" width="100%" />
</AspectRatio>
}
