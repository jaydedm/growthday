import React from 'react';
import { TypographyEllipsis } from '@/components/typography-ellipsis';
import { RenderHTML } from '@/libs/editor/html';
import { Schema } from '@/schema';
import {
  Box,
  CardActionArea,
  CardContent,
  Stack,
} from '@mui/material';
import { useRouter } from '@/hooks/use-router';

import { EntityCardImage } from '@/app/[lang]/(shell)/components/entity/entity-card-image';
export type CommunityFeedItem = Schema['CommunityItem']['type'];

interface FeatureVideoPostProps {
  item: CommunityFeedItem;
  href: string;
  imagePriority: boolean;
  isMobileView: boolean;
}

export const FeatureVideoPost: React.FC<FeatureVideoPostProps> = ({
  item, href, imagePriority, isMobileView }) => {
  const router = useRouter();

  const handleClick = () => {
    if (href) {
      router.push(href);
    }
  }

  return (
    <>
      {
        item.entityInfo && (
          <CardActionArea component="div" onClick={handleClick}>
            <Box p={2} border={1} borderRadius={2} borderColor="grey.300">
              <Stack spacing={0} direction="row">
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
                      {item.entityInfo.title}
                    </TypographyEllipsis>
                    <TypographyEllipsis
                      rows={isMobileView ? 2 : 4}
                      variant="body2"
                      color="text.secondary"
                      component="div"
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
          </CardActionArea>
        )
      }
    </>
  );
};
