import { useS3Images } from '@/hooks/use-s3-images';
import { styled } from '@mui/material/styles';
import {
  DetailedHTMLProps,
  ForwardedRef,
  forwardRef,
  ImgHTMLAttributes,
} from 'react';

export type S3ImageProps = DetailedHTMLProps<
  ImgHTMLAttributes<HTMLImageElement>,
  HTMLImageElement
> & {
  s3Key?: string;
};

const StyledImage = styled('img')(({ theme }) => ({
  display: 'block',
  width: '100%',
}));

function S3ImageInternal(
  { s3Key, src, ...props }: S3ImageProps,
  ref: ForwardedRef<HTMLImageElement>
) {
  const [{ data }] = useS3Images(s3Key);
  return (
    <StyledImage alt="" ref={ref} {...props} src={data?.url?.href || src} />
  );
}

export const S3Image = forwardRef(S3ImageInternal);
