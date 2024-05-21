// import { useGetRecentPlayed } from '@/app/[lang]/(shell)/learn/api/recent-played';
import { treeItemClasses } from '@mui/x-tree-view/TreeItem';
import { usePathname, useRouter } from 'next/navigation';
import { useCallback } from 'react';
import { playerStore } from '@/stores/player-store';
// import { GetEntityItem } from '../../types';
import { styled } from '@mui/material/styles';
import { TreeItem2, TreeItem2Props } from '@mui/x-tree-view/TreeItem2';
import { OutlineTreeItemIcon } from './outline-tree-item-icon';

const StyledTreeItem = styled(TreeItem2)(({ theme }) => ({
  [`& > .${treeItemClasses.content}`]: {
    borderRadius: theme.spacing(0.5),
    padding: theme.spacing(0.75, 1),
    margin: theme.spacing(0.5, 0),

    [`& > .${treeItemClasses.label}`]: {
      fontSize: '1rem',
    },

    [`& > .${treeItemClasses.iconContainer}`]: {
      marginRight: '0.5rem',
      width: '2rem',
      height: '2rem',
    },
  },
}));

export type OutlineTreeItemProps = TreeItem2Props & {
  item: any; // GetEntityItem;
  authorized: boolean;
  itemId: string;
  activeSlugId: string;
};

export function OutlineTreeItem({
  item,
  authorized,
  activeSlugId,
  ...props
}: OutlineTreeItemProps) {
  const isTextCourse = !item.playbackContents?.items.length;
  const playerRef = playerStore.useTracked.playerInstance(item.id)?.ref;
  // const { recentPlayed } = useGetRecentPlayed(item.id);
  // const progressPercentage = recentPlayed?.playbackPercentage ?? 0;

  const router = useRouter();
  const pathname = usePathname();
  const newPathname = pathname.replace(activeSlugId, item.slugId);
  const isActive = activeSlugId === item.slugId;

  const handleMouseEnter = () => {
    if (!isActive) {
      router.prefetch(newPathname);
    }
  };

  const handleClick = () => {
    if (isActive) {
      if (authorized) {
        const player = playerRef?.current;
        if (player) {
          if (player.state.playing) {
            void player.pause();
          } else {
            void player.play();
          }
        }
      }
    } else {
      router.push(newPathname);
    }
  };

  const endIcon = useCallback(
    () => (
      <OutlineTreeItemIcon
        isTextCourse={isTextCourse}
        playerRef={playerRef}
        progress={ 0 } // progressPercentage}
        authorized={authorized}
      />
    ),
    // [isTextCourse, playerRef, progressPercentage, authorized]
    [isTextCourse, playerRef, authorized]
  );

  return (
    <StyledTreeItem
      onClick={handleClick}
      onMouseEnter={handleMouseEnter}
      slots={{
        endIcon,
      }}
      label={item.title}
      {...props}
    />
  );
}
