import React from 'react';
import Image from 'next/image';
import { TypographyEllipsis } from '@/components/typography-ellipsis';
import { RenderHTML } from '@/libs/editor/html';
import { Schema } from '@/schema';
import {
  Box,
  CardActionArea,
  CardContent,
  Stack,
} from '@mui/material';
import { EntityCardImage } from '@/app/[lang]/(shell)/components/entity/entity-card-image';

export type CommunityFeedItem = Schema['CommunityItem']['type'];

interface ChallengeFeedPostProps {
  item: CommunityFeedItem;
  href: string;
  imagePriority: boolean;
  isMobileView: boolean;
}

export const ChallengeFeedPost: React.FC<
  ChallengeFeedPostProps
> = ({ item, href, imagePriority, isMobileView }) => {

  const challengePostImageUrl = item?.images?.[0]?.url;

  return (
    <>
      <CardActionArea href={href ?? ''}>
        <Box p={2} border={1} borderRadius={2} borderColor="grey.300">

          <Stack spacing={0} direction="row" >
            {/* entityInfo model does not contain all the propertys of the entity type */}
            <EntityCardImage
              entity={item.entityInfo as any}
              width={isMobileView ? 160 : 296}
              priority={imagePriority}
            />
            <Stack flex={1} spacing={0} direction="column">
              <CardContent
                sx={{
                  minHeight: isMobileView ? 120 : 132,
                  pb: 0.5
                }}
              >
                <TypographyEllipsis
                  rows={isMobileView ? 1 : 2}
                  gutterBottom
                  variant={isMobileView ? 'body1' : 'h6'}
                >
                  {item?.entityInfo?.title}
                </TypographyEllipsis>
                <TypographyEllipsis
                  rows={isMobileView ? 2 : 4}
                  variant="body2"
                  color="text.secondary"
                >
                  <RenderHTML color="text.secondary">
                    {item.entityInfo?.description}
                  </RenderHTML>
                </TypographyEllipsis>
              </CardContent>
            </Stack>
            {/* )} */}
          </Stack>
        </Box>
      </CardActionArea >
      {
        challengePostImageUrl && (
          <Box p={2} display="flex" justifyContent="center">
            <Image
              width={700}
              height={500}
              sizes={'600px'}
              style={{ objectFit: 'contain', borderRadius: 6 }}
              src={challengePostImageUrl}
              alt={item?.entityInfo?.title ?? ''}
            />
          </Box>)
      }
    </>
  );
};
