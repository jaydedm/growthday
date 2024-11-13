import { CdnImage } from '@/api/cdn/types';
import { AspectRatio } from '@/components/aspect-ratio';
import { RenderHTML } from '@/libs/editor/html';
import Box from '@mui/material/Box';
import Image from 'next/image';

export type OfferingImageProps = {
  image?: CdnImage | null;
  heading?: string | null;
};

export function OfferingImage({ image, heading }: OfferingImageProps) {
  if (!image && !heading) {
    return null;
  }

  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        gap: { xs: 1.5, sm: 2 },
        borderColor: 'divider',
        borderWidth: 1,
        borderStyle: 'solid',
        borderRadius: 2,
        p: { xs: 1.5, sm: 2, md: 3 }
      }}
    >
      {image?.url && (
        <AspectRatio
          sx={{ maxWidth: 480, margin: 'auto', width: '100%' }}
          ratio={[image.width || 16, image.height || 9]}
        >
          <Image style={{ borderRadius: 6 }} src={image.url} alt="" fill />
        </AspectRatio>
      )}
      {heading && <RenderHTML textAlign="center">{heading}</RenderHTML>}
    </Box>
  );
}
