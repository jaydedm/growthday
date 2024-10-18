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
import { CdnImageItem, CdnImageItemProps } from './cdn-image-item';
import useStableCallback from '@/hooks/use-stable-callback';
import { CdnImage } from '@/__generated__/API';
import { useCreateAndUploadCdnImage } from '@/api/cdn/create';
import { useDeleteCdnImage } from '@/api/cdn/delete';

export type CdnImageUploadRenderProps = {
  remove(): void;
  retry(): void;
  loading?: boolean;
  error?: boolean;
};

export type CdnImageUploadProps = {
  children(props: CdnImageUploadRenderProps): ReactNode;
  imageFile: ImageFile;
  onUpload?: (imageId: string, uploadedImage: CdnImage) => void | Promise<void>;
  partitionId: string;
  onUploadError?(): void;
  onRemove?: () => void;
};

export function CdnImageUpload({
  imageFile,
  children,
  onUpload,
  onUploadError,
  onRemove,
  partitionId
}: CdnImageUploadProps) {
  const {
    mutateAsync: uploadImage,
    isPending: loading,
    error
  } = useCreateAndUploadCdnImage();
  const imageUploadPromise = useRef<Promise<
    { id: string } | null | undefined
  > | null>(null);

  const upload = useStableCallback(async (imageFile: ImageFile) => {
    if (loading || imageUploadPromise.current) {
      return;
    }
    try {
      const promise = uploadImage({
        file: imageFile.file,
        filename: imageFile.file.name,
        partitionId
      });
      // Store the promise in ref for remove
      imageUploadPromise.current = promise;
      const response = await promise;
      imageUploadPromise.current = null;
      if (!response) {
        throw new Error('Empty response on upload');
      }
      onUpload?.(imageFile.id, {
        cdnId: response.id,
        url: response.cdnUrl,
        height: imageFile.height,
        width: imageFile.width
      } as CdnImage);
    } catch (error) {
      onUploadError?.();
      console.error('Error uploading image: ', error);
    }
  });

  const onMount = useStableCallback(() => {
    upload(imageFile);
  });
  useEffect(() => {
    void onMount();
  }, [onMount]);

  const { mutateAsync: deleteCdnImage } = useDeleteCdnImage();
  const removeImage = async () => {
    try {
      const promise = imageUploadPromise.current;
      if (promise) {
        const response = await promise;
        if (response?.id) {
          await deleteCdnImage({ id: response.id });
        }
      }
    } catch (error: any) {
      console.log('error removing image', error.message);
    }
    onRemove?.();
  };

  const retryUpload = useStableCallback(() => upload(imageFile));
  const renderedChildren = children({
    remove: removeImage,
    retry: retryUpload,
    loading,
    error: !!error
  });

  return <>{renderedChildren}</>;
}

export type CdnImageUploadItemProps = Omit<CdnImageUploadProps, 'children'> &
  Pick<CdnImageItemProps, 'ratio' | 'width'>;

export function CdnImageUploadItem({
  imageFile,
  ratio,
  width,
  ...rest
}: CdnImageUploadItemProps) {
  return (
    <CdnImageUpload imageFile={imageFile} {...rest}>
      {({ loading, error, remove, retry }) => (
        <CdnImageItem ratio={ratio} width={width} onRemove={remove} src={imageFile.url}>
          <Backdrop
            open
            sx={{
              position: 'absolute',
              zIndex: 0
            }}
          />
          {loading ? (
            <LinearProgress
              color="inherit"
              variant="indeterminate"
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
          ) : error ? (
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
                <Trans id="cdnImageUpload.error">Upload Failed</Trans>
              </Typography>
              <div>
                <Button
                  onClick={retry}
                  size="small"
                  color="error"
                  startIcon={<ReplayOutlinedIcon />}
                >
                  <Trans id="cdnImageUpload.retry">Retry</Trans>
                </Button>
              </div>
            </Stack>
          ) : null}
        </CdnImageItem>
      )}
    </CdnImageUpload>
  );
}
