import { AssetType } from '@/__generated__/API';
import { CdnImage } from '@/api/cdn/types';
import { AspectRatio } from '@/components/aspect-ratio';
import { Player } from '@/components/player';
import { Offering } from '@/entitlements/types';
import { RenderHTML } from '@/libs/editor/html';
import Box from '@mui/material/Box';
import Image from 'next/image';

export type OfferingMediaProps = {
  id: string;
  image?: CdnImage | null;
  media?: Offering['media'] | null;
  heading?: string | null;
};

export function OfferingMedia({
  id,
  image,
  heading,
  media
}: OfferingMediaProps) {
  if (!image && !media && !heading) {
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
      {media?.assetType && media?.locator ? (
        <Player
          autoPlay
          assetType={media.assetType as AssetType}
          locator={media.locator}
          entityId={id}
          title={media.title ?? ''}
          disableMiniPlayer
        />
      ) : (
        image?.url && (
          <AspectRatio
            sx={{ maxWidth: 480, margin: 'auto', width: '100%' }}
            ratio={[image.width || 16, image.height || 9]}
          >
            <Image
              style={{ borderRadius: 6 }}
              src={image.url}
              alt=""
              fill
              priority
              sizes="480px"
            />
          </AspectRatio>
        )
      )}
      {heading && <RenderHTML textAlign="center">{heading}</RenderHTML>}
    </Box>
  );
}
