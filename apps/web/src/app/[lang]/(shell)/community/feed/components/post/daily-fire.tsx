import {
  Card,
  CardActionArea
} from '@mui/material';
import { useLingui } from '@lingui/react';
import React from 'react';
import { Schema } from '@/schema';
import { styled, Theme } from '@mui/material/styles';
export type CommunityFeedItem = Schema['CommunityItem']['type'];
import { TypographyEllipsis } from '@/components/typography-ellipsis';
interface DailyFireFeedPostProps {
  item: CommunityFeedItem;
  href: string;
  isMobileView: boolean;
}
import dailyFireBG from '@/assets/images/daily-fire-bg.webp'

const StyledBox = styled(Card)(({ theme }: { theme: Theme }) => ({
  backgroundColor: theme.palette.secondary.main,
  width: "100%",
  maxHeight: "8rem",
  backgroundImage: `url(${dailyFireBG.src})`,
  backgroundSize: "cover",
  padding: "0.5rem 1rem",
  color: "white",
}));

export const DailyFirePost: React.FC<
  DailyFireFeedPostProps
> = ({ item, href, isMobileView }) => {
  const { i18n } = useLingui();


  return (
    <CardActionArea href={href ?? ''}>
      <StyledBox >
        <TypographyEllipsis
          rows={isMobileView ? 2 : 4}
          variant="body2"
        >
          {i18n.t({ id: 'entity.dailyFire', message: 'Daily Fire' })}
          🔥
        </TypographyEllipsis>
        <TypographyEllipsis
          rows={isMobileView ? 1 : 2}
          variant={isMobileView ? 'body1' : 'h6'}
        >
          {item.entityInfo?.title}
        </TypographyEllipsis>
      </StyledBox>
    </CardActionArea>
  );
};
