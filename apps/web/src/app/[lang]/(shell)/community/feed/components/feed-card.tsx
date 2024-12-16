'use client';

import { Schema } from '@/schema';
import { EntityType } from '@/__generated__/API';
import { getEntityPath } from '@/utils/get-entity-path';
import { useBoolean } from 'usehooks-ts';
import { useState, useMemo } from 'react';
import {
  Box,
  CardContent,
  Card,
  Theme,
  useMediaQuery
} from '@mui/material';
import {
  Dialog,
  DialogContent,
} from '@mui/material';
import { authStore } from '@/stores/auth-store';

import { CloseButton } from '@/components/close-button';
import { CommunityFeedCardHeader } from './feed-card-header';
import { CommunityFeedCardFooter } from './feed-card-footer';
import { DailyFirePost } from './post/daily-fire';
import { FeatureVideoPost } from './post/feature-video';
import { ChallengeFeedPost } from './post/challenge';
import { useDeleteFeedPostMutation } from '../../api/community-feed';

export type CommunityFeedItem = Schema['CommunityItem']['type'];

interface CommunityFeedCardProps {
  item: CommunityFeedItem;
  imagePriority?: boolean;
}

export function CommunityFeedCard({ item, imagePriority = false }: CommunityFeedCardProps) {
  const isMobileView = useMediaQuery((theme: Theme) =>
    theme.breakpoints.down('md')
  );
  const [actionMode, setActionMode] = useState<string>('');

  const userProfileId = authStore.useTracked.userId();

  const isOwner = useMemo(
    () =>
      !!userProfileId &&
      userProfileId === item?.authorId,
    [userProfileId, item?.authorId]
  );

  const { mutate: deleteCommentMutation } = useDeleteFeedPostMutation();

  const validateUserAction = (mode: string) => {
    if (!isOwner) return;
    if (mode === 'delete') {
      deleteCommentMutation({ feed: item });
    } else {
      setActionMode('edit');
      open();
    }
  }
  // the entity model for does not include all the properties needeed to be an entity type
  const entityInfo = { ...item.entityInfo, id: (item?.entityInfo?.entityId || '') } as any;
  const href = item.entityInfo ? getEntityPath(entityInfo) : '/';
  const { value: isExpanded, setTrue: open, setFalse: close } = useBoolean();

  if (!item) return null;

  const itemComponent = () => {
    let entityComponent = null;

    switch (item?.entityInfo?.entityType as EntityType) {
      case EntityType.DAILYFIRE:
        entityComponent = (<DailyFirePost
          item={item}
          href={href}
          isMobileView={isMobileView}
        />)
        break;
      case EntityType.CHALLENGE:
        entityComponent = (<ChallengeFeedPost
          item={item}
          href={href}
          isMobileView={isMobileView}
          imagePriority={imagePriority}
        />)
        break;
      default:
        entityComponent = (<FeatureVideoPost
          item={item}
          href={href}
          imagePriority={imagePriority}
          isMobileView={isMobileView}
        />)
        break;
    }
    return entityComponent
  };

  const FeedItem = () => (
    <>
      {/** Entity Post Footer Area */}
      <CommunityFeedCardHeader
        displayName={item.displayName}
        profileImage={item.profileImage}
        createdAt={item.createdAt}
        setMode={validateUserAction}
        mode={actionMode}
        isOwner={isOwner}
      />
      {/** Entity Post Body Area */}
      <Box sx={{ p: 1 }}>
        {itemComponent()}
      </Box>
    </>
  );

  return (
    <Box mb={2}>
      <Card>
        <CardContent sx={{ p: 1 }}>
          <Box>
            <FeedItem />
          </Box>
          {/** Entity Footer Area */}
          <CommunityFeedCardFooter mode={actionMode} item={item} open={open} isExpanded={isExpanded} href={href ?? ''} setMode={setActionMode} />
        </CardContent>
      </Card>

      <Dialog fullWidth open={isExpanded} onClose={close} maxWidth="lg" sx={{ padding: 0 }}>
        <CloseButton
          sx={{
            position: 'absolute',
            top: 8,
            right: 8,
            zIndex: 2,
            backgroundColor: 'background.default',
            '&:hover, &:focus': {
              backgroundColor: 'background.paper'
            }
          }}
          onClick={close}
        />
        <DialogContent>
          <FeedItem />
          {/** Entity Footer Area */}
          <CommunityFeedCardFooter mode={actionMode} item={item} open={open} isExpanded={isExpanded} href={href ?? ''} setMode={setActionMode} />
        </DialogContent>
      </Dialog>
    </Box >
  );
}
