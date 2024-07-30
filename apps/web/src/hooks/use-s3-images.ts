'use client';

import { getUrl } from '@aws-amplify/storage';
import { useQueries } from '@tanstack/react-query';

export const S3_IMAGE_EXPIRY = 2 * 60 * 60;

export async function getS3Image(s3Key: string) {
  return getUrl({
    path: s3Key,
    options: {
      validateObjectExistence: false,
      expiresIn: S3_IMAGE_EXPIRY,
      useAccelerateEndpoint: true
    }
  });
}

export function useS3Images(...s3Keys: Array<string | null | undefined>) {
  return useQueries({
    queries: s3Keys.map((s3Key) => ({
      queryKey: ['s3-image', s3Key],
      queryFn: () => getS3Image(s3Key!),
      enabled: !!s3Key,
      staleTime: S3_IMAGE_EXPIRY
    }))
  });
}
