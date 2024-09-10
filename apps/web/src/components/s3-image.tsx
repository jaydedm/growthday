import { useS3Images } from '@/hooks/use-s3-images';
import { staticImages } from '@/utils/static-images';
import { styled } from '@mui/material/styles';
import Image, { ImageProps } from 'next/image';
import { ForwardedRef, forwardRef } from 'react';

export type S3ImageProps = Partial<
  ImageProps & {
    s3Key: string;
  }
>;

const StyledImage = styled(Image)({
  display: 'block',
  width: '100%'
});

function S3ImageInternal(
  { s3Key, src, ...props }: S3ImageProps,
  ref: ForwardedRef<HTMLImageElement>
) {
  const [{ data }] = useS3Images(s3Key);
  return (
    <StyledImage
      alt=""
      ref={ref}
      {...props}
      src={data?.url?.href || src || staticImages.blurhash}
    />
  );
}

export const S3Image = forwardRef(S3ImageInternal);
