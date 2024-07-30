import { TransferProgressEvent, uploadData } from '@aws-amplify/storage';
import dayjs from 'dayjs';
import { useCallback } from 'react';

export type S3UploadOptions = {
  file: File;
  feature: string;
  access?: 'private' | 'protected';
  onProgress?: (event: TransferProgressEvent) => void;
};

export function useS3Uploader() {
  return useCallback(
    ({ feature, file, onProgress, access = 'private' }: S3UploadOptions) => {
      const now = dayjs();
      return uploadData({
        path: ({ identityId }) =>
          [
            access,
            identityId,
            feature,
            now.year(),
            now.month(),
            `${now.valueOf()}-${file.name.toLowerCase()}`
          ].join('/'),
        data: file,
        options: {
          onProgress,
          contentType: file.type,
          useAccelerateEndpoint: true
        }
      });
    },
    []
  );
}
