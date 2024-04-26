import { roundOff } from '@/utils/round-off';
import PauseRoundedIcon from '@mui/icons-material/PauseRounded';
import CircularProgress from '@mui/material/CircularProgress';
import { treeItemClasses } from '@mui/x-tree-view/TreeItem';
import { useThrottle } from '@react-hook/throttle';
import { MediaPlayerInstance, useMediaState } from '@vidstack/react';
import { usePathname, useRouter } from 'next/navigation';
import { RefObject, useCallback, useEffect } from 'react';
import { playerStore } from '@/stores/player-store';
import ArticleOutlinedIcon from '@mui/icons-material/ArticleOutlined';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import PlayArrowRoundedIcon from '@mui/icons-material/PlayArrowRounded';
import { GetEntityItem } from '../../types';
import { styled } from '@mui/material/styles';
import { TreeItem2, TreeItem2Props } from '@mui/x-tree-view/TreeItem2';

const StyledTreeItem = styled(TreeItem2, {
  shouldForwardProp: (propName) => propName !== 'authorized',
})<{ authorized: boolean }>(({ theme, authorized }) => ({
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
      backgroundColor: authorized
        ? `rgba(${theme.palette.primary.mainChannel} / 0.16)`
        : theme.palette.grey[300],
      borderRadius: '50%',
      position: 'relative',

      svg: {
        color: authorized
          ? theme.palette.primary.main
          : theme.palette.grey[700],
        fontSize: '1.4rem',
        alignSelf: 'center',
      },
    },
  },
}));

export const StyledCircularProgress = styled(CircularProgress)({
  position: 'absolute',
  top: 0,
  left: 0,
  right: 0,
  bottom: 0,
});

export type OutlineTreeItemProps = TreeItem2Props & {
  item: GetEntityItem;
  authorized: boolean;
  itemId: string;
  activeSlugId: string;
};

type MediaIconProps = {
  playerRef: RefObject<MediaPlayerInstance>;
};

function MediaIcon({ playerRef }: MediaIconProps) {
  const playing = useMediaState('playing', playerRef);
  // 2nd argument is fps. 1/2 would mean every 2 seconds.
  const [progress, setProgress] = useThrottle(() => {
    const player = playerRef.current;
    if (player) {
      return roundOff(
        ((player.state.currentTime || 0) / (player.state.duration || 1)) * 100
      );
    }
    return 0;
  }, 1 / 2);

  useEffect(() => {
    return playerRef.current?.subscribe(({ currentTime, duration }) => {
      setProgress(roundOff((currentTime / duration) * 100));
    });
  }, [playerRef, setProgress]);

  return (
    <>
      <StyledCircularProgress
        size={32}
        value={progress}
        variant="determinate"
      />
      {playing ? <PauseRoundedIcon /> : <PlayArrowRoundedIcon />}
    </>
  );
}

export function OutlineTreeItem({
  item,
  authorized,
  activeSlugId,
  ...props
}: OutlineTreeItemProps) {
  const isTextCourse = !item.playbackContents?.items.length;
  const playerRef = playerStore.useTracked.playerInstance(item.id)?.ref;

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
      const player = playerRef?.current;
      if (player) {
        if (player.state.playing) {
          void player.pause();
        } else {
          void player.play();
        }
      }
    } else {
      router.push(newPathname);
    }
  };

  const PlayerMediaIcon = useCallback(
    () =>
      playerRef?.current ? (
        <MediaIcon playerRef={playerRef} />
      ) : (
        <PlayArrowRoundedIcon />
      ),
    [playerRef]
  );

  return (
    <StyledTreeItem
      authorized={authorized}
      onClick={handleClick}
      onMouseEnter={handleMouseEnter}
      slots={{
        endIcon: authorized
          ? isTextCourse
            ? ArticleOutlinedIcon
            : PlayerMediaIcon
          : LockOutlinedIcon,
      }}
      label={item.title}
      {...props}
    />
  );
}
