import { CdnImage } from '@/api/cdn/types';
import { AspectRatio } from '@/components/aspect-ratio';
import { RenderHTML } from '@/libs/editor/html';
import Box from '@mui/material/Box';
import Image from 'next/image';

export type OfferingImageProps = {
  image?: CdnImage | null;
  description?: string | null;
};

export function OfferingImage({ image, description }: OfferingImageProps) {
  if (!image && !description) {
    return null;
  }

  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        gap: 2,
        borderColor: 'divider',
        borderWidth: 1,
        borderStyle: 'solid',
        borderRadius: 2,
        p: 3
      }}
    >
      {image?.url && (
        <AspectRatio
          sx={{ maxWidth: 480, margin: 'auto', width: '100%' }}
          ratio={[16, 9]}
        >
          <Image style={{ borderRadius: 6 }} src={image.url} alt="" fill />
        </AspectRatio>
      )}
      {description && <RenderHTML textAlign="center">{description}</RenderHTML>}
    </Box>
  );
}
