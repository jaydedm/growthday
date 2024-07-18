import { useS3Uploader } from '@/hooks/use-s3-uploader';
import { useUpdatedValue } from '@/hooks/use-updated-value';
import { ImageFile } from '@/utils/compress-image';
import { remove, UploadDataWithPathOutput } from '@aws-amplify/storage';
import { Trans } from '@lingui/macro';
import ReplayOutlinedIcon from '@mui/icons-material/ReplayOutlined';
import Backdrop from '@mui/material/Backdrop';
import Button from '@mui/material/Button';
import LinearProgress from '@mui/material/LinearProgress';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import round from 'lodash-es/round';
import { useCallback, useEffect, useRef, useState } from 'react';
import { ImageItem } from './image-item';

export type UploadedImage = {
  s3Key: string;
  width?: number | null;
  height?: number | null;
};

export type ImageUploadItemProps = {
  feature: string;
  access?: 'private' | 'protected';
  imageFile: ImageFile;
  onUpload?: (imageId: string, uploadedImage: UploadedImage) => void;
  onRemove?: () => void;
};

export function ImageUploadItem({
  imageFile,
  onUpload,
  onRemove,
  feature,
  access
}: ImageUploadItemProps) {
  const [progress, setProgress] = useState(0);
  const s3Upload = useS3Uploader();
  const onUploadRef = useUpdatedValue(onUpload);
  const uploadTaskRef = useRef<UploadDataWithPathOutput>();

  const handleUpload = useCallback(async () => {
    setProgress(0);
    try {
      let uploadResult = await uploadTaskRef.current?.result;
      if (!uploadResult) {
        uploadTaskRef.current = s3Upload({
          feature,
          access,
          file: imageFile.file,
          onProgress: (event) => {
            if (event.totalBytes) {
              setProgress(
                round((event.transferredBytes / event.totalBytes) * 100, 2)
              );
            }
          }
        });
        uploadResult = await uploadTaskRef.current.result;
      }
      if (uploadResult) {
        onUploadRef.current?.(imageFile.id, {
          s3Key: uploadResult.path,
          height: imageFile.height,
          width: imageFile.width
        });
      }
    } catch (error) {
      console.error('Error uploading image: ', error);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    s3Upload,
    imageFile.file,
    imageFile.height,
    imageFile.width,
    onUploadRef
  ]);

  useEffect(() => {
    void handleUpload();
  }, [handleUpload]);

  const handleRemove = async () => {
    try {
      if (uploadTaskRef.current?.state === 'IN_PROGRESS') {
        uploadTaskRef.current?.cancel();
      }
      if (uploadTaskRef.current?.result) {
        const result = await uploadTaskRef.current?.result;
        if (result) {
          void remove({
            path: result.path
          });
        }
      }
    } catch (error: any) {
      console.log('error removing image', error.message);
    }
    onRemove?.();
  };

  return (
    <ImageItem
      onRemove={handleRemove}
      height={imageFile.height}
      width={imageFile.width}
      src={imageFile.url}
    >
      <Backdrop
        open
        sx={{
          position: 'absolute',
          zIndex: 0
        }}
      />
      {!uploadTaskRef.current?.state ||
      uploadTaskRef.current?.state === 'IN_PROGRESS' ? (
        <LinearProgress
          color="inherit"
          variant="determinate"
          value={progress}
          sx={{
            position: 'absolute',
            top: 3,
            right: 3,
            left: 3,
            zIndex: 1,
            height: 6,
            borderRadius: 8,
            color: 'white'
          }}
        />
      ) : uploadTaskRef.current?.state === 'ERROR' ? (
        <Stack
          sx={{
            position: 'absolute',
            top: '50%',
            left: 8,
            right: 8,
            zIndex: 1,
            transform: 'translateY(-50%)',
            textAlign: 'center'
          }}
          direction="column"
        >
          <Typography color="white" variant="subtitle2" fontWeight={600}>
            <Trans id="imageUpload.error">Upload Failed</Trans>
          </Typography>
          <div>
            <Button
              onClick={(event) => {
                event.stopPropagation();
                void handleUpload();
              }}
              size="small"
              color="error"
              startIcon={<ReplayOutlinedIcon />}
            >
              <Trans id="imageUpload.retry">Retry</Trans>
            </Button>
          </div>
        </Stack>
      ) : null}
    </ImageItem>
  );
}
