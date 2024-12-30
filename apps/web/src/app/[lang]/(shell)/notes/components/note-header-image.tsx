import Image from 'next/image';
import { Box, Skeleton, Link } from '@mui/material';
import noteHeaderImage from './note-header-image.png';
import noteHeaderDailyFire from './note-header-daily-fire.png';
import { EntityType } from '@/__generated__/API';
import { useTheme } from '@mui/material/styles';
import useMediaQuery from '@mui/material/useMediaQuery';

export type NoteHeaderImageProps = {
  loading: boolean;
  title: string;
  href: string;
  entityType: EntityType;
  image?: any;
}

export function NoteHeaderImage({ loading, title, href, entityType, image }: NoteHeaderImageProps) {
  const imageSrc = image
    ? image?.url
    : entityType === EntityType.DAILYFIRE
      ? noteHeaderDailyFire
      : noteHeaderImage;
  
    const theme = useTheme();
    const isSmall = useMediaQuery(theme.breakpoints.down('md'));

  return (
    <>
      {loading ? (
        <Box width={isSmall ? '100%' : '120px'} flexShrink={0} sx={{ mr: 1 }}>
          <Skeleton
            variant="rectangular"
            height={isSmall ? '250px' : '60px'}
            sx={{
              borderRadius: '8px',
              width: isSmall ? '100%' : '108px'
            }}
          />
        </Box>
      ) : (
        <Box width={isSmall ? '100%' : '120px'} flexShrink={0} sx={{ mr: 1 }}>
          <Link href={href}>
            <Image
              src={imageSrc}
              width={1280}
              height={720}
              alt={`${title}`}
              style={{
                width: isSmall ? '100%' : '108px',
                height: 'auto',
                borderRadius: '8px',
                marginTop: isSmall ? '8px' : undefined
              }}
            />
          </Link>
        </Box>
      )}
    </>
  )
}
