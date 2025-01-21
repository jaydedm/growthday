import { useS3Uploader } from '@/hooks/use-s3-uploader';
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
import { ReactNode, useEffect, useRef, useState } from 'react';
import { ImageItem } from './image-item';
import useStableCallback from '@/hooks/use-stable-callback';
import { useForceUpdate } from '@/hooks/use-force-update';

export type UploadedImage = {
  s3Key: string;
  width?: number | null;
  height?: number | null;
};

export type ImageUploadRenderProps = {
  remove(): void;
  retry(): void;
  uploadTask: UploadDataWithPathOutput | null;
  progress: number;
};

export type ImageUploadProps = {
  children(props: ImageUploadRenderProps): ReactNode;
  feature: string;
  access?: 'private' | 'protected';
  imageFile: ImageFile;
  onUpload?: (
    imageId: string,
    uploadedImage: UploadedImage
  ) => void | Promise<void>;
  onUploadError?(): void;
  onRemove?: () => void;
  enablePrivacy?: boolean;
};

export function ImageUpload({
  imageFile,
  children,
  onUpload,
  onUploadError,
  onRemove,
  access,
  feature
}: ImageUploadProps) {
  const [progress, setProgress] = useState(0);
  const s3Upload = useS3Uploader();
  const onUploadStable = useStableCallback(onUpload);
  const uploadTaskRef = useRef<UploadDataWithPathOutput | null>(null);
  const forceUpdate = useForceUpdate();

  const upload = useStableCallback(
    async (imageFile: ImageFile, forced?: boolean) => {
      setProgress(0);
      try {
        let uploadResult = !forced
          ? await uploadTaskRef.current?.result
          : undefined;
        if (!uploadResult) {
          const currentUploadTask = s3Upload({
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
          uploadTaskRef.current = currentUploadTask;
          if (forced) {
            forceUpdate();
          }
          uploadResult = await currentUploadTask.result;
        }

        if (uploadResult) {
          await onUploadStable(imageFile.id, {
            s3Key: uploadResult.path,
            height: imageFile.height,
            width: imageFile.width
          });
        }
      } catch (error) {
        forceUpdate();
        onUploadError?.();
        console.error('Error uploading image: ', error);
      }
    }
  );

  const retryUpload = useStableCallback(() => upload(imageFile, true));

  useEffect(() => {
    void upload(imageFile);
  }, [imageFile, upload]);

  const removeImage = async () => {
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

  const renderedChildren = children({
    progress,
    remove: removeImage,
    retry: retryUpload,
    uploadTask: uploadTaskRef.current
  });

  return <>{renderedChildren}</>;
}

export type ImageUploadItemProps = Omit<ImageUploadProps, 'children'>;

export function ImageUploadItem({
  imageFile,
  enablePrivacy,
  ...rest
}: ImageUploadItemProps) {
  return (
    <ImageUpload imageFile={imageFile} {...rest}>
      {({ uploadTask, remove, retry, progress }) => (
        <ImageItem
          onRemove={remove}
          src={imageFile.url}
          enablePrivacy={enablePrivacy}
        >
          <Backdrop
            open
            sx={{
              position: 'absolute',
              zIndex: 0
            }}
          />
          {!uploadTask?.state || uploadTask?.state === 'IN_PROGRESS' ? (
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
          ) : uploadTask?.state === 'ERROR' ? (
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
              <Typography
                variant="subtitle2"
                fontWeight={700}
                color="common.white"
                sx={(theme) => ({
                  textShadow: `2px 2px 5px ${theme.palette.common.black}`
                })}
              >
                <Trans id="imageUpload.error">Upload Failed</Trans>
              </Typography>
              <div>
                <Button
                  onClick={retry}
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
      )}
    </ImageUpload>
  );
}
