'use client';

import { useLingui } from '@lingui/react';
import { svgIconClasses } from '@mui/material/SvgIcon';
import round from 'lodash-es/round';
import { isMediaComplete } from '../../utils/is-media-complete';
import ArticleOutlinedIcon from '@mui/icons-material/ArticleOutlined';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import CheckIcon from '@mui/icons-material/Check';
import PauseRoundedIcon from '@mui/icons-material/PauseRounded';
import PlayArrowRoundedIcon from '@mui/icons-material/PlayArrowRounded';
import CircularProgress, {
  circularProgressClasses
} from '@mui/material/CircularProgress';
import { styled } from '@mui/material/styles';
import { useThrottle } from '@react-hook/throttle';
import { MediaPlayerInstance, useMediaState } from '@vidstack/react';
import { RefObject, useEffect } from 'react';

export const StyledCircularProgress = styled(CircularProgress)({
  position: 'absolute',
  top: 0,
  left: 0,
  right: 0,
  bottom: 0
});

export type OutlineTreeItemIconProps = {
  progress?: number;
  isLessonCompleted?: boolean;
  playing?: boolean;
  authorized?: boolean;
  isTextCourse?: boolean;
  playerRef?: RefObject<MediaPlayerInstance>;
};

const IconContainer = styled('div', {
  shouldForwardProp: (propName) =>
    !['authorized', 'completed'].includes(propName as string)
})<{ authorized?: boolean; completed?: boolean }>(
  ({ theme, authorized, completed }) => ({
    width: '100%',
    height: '100%',
    backgroundColor: authorized
      ? completed
        ? theme.palette.success.main
        : `rgba(${theme.palette.primary.mainChannel} / 0.16)`
      : theme.palette.grey[300],
    borderRadius: '50%',
    position: 'relative',
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',

    [`svg.${svgIconClasses.root}`]: {
      color: authorized
        ? completed
          ? theme.palette.success.contrastText
          : theme.palette.primary.main
        : theme.palette.grey[700],
      fontSize: '1.4rem',
      alignSelf: 'center'
    },

    [`.${circularProgressClasses.root}`]: {
      ...(authorized
        ? {
            color: completed
              ? theme.palette.success.main
              : theme.palette.primary.main
          }
        : {
            display: 'none'
          })
    }
  })
);

function EntityIcon({
  authorized,
  progress,
  isLessonCompleted,
  playing,
  isTextCourse
}: OutlineTreeItemIconProps) {
  const { i18n } = useLingui();
  const completed = isLessonCompleted || (isMediaComplete(progress) && !playing);

  const Icon = authorized
    ? isTextCourse
      ? ArticleOutlinedIcon
      : playing
        ? PauseRoundedIcon
        : completed
          ? CheckIcon
          : PlayArrowRoundedIcon
    : LockOutlinedIcon;

  // const color = isComplete

  return (
    <IconContainer authorized={authorized} completed={completed}>
      <StyledCircularProgress
        size={32}
        value={progress}
        variant="determinate"
        aria-label={i18n.t('course-outline.aria.video-progress')}
      />
      <Icon />
    </IconContainer>
  );
}

function EntityIconWithPlayerRef({
  playerRef,
  ...props
}: OutlineTreeItemIconProps) {
  const playing = useMediaState('playing', playerRef);

  // 2nd argument is fps. 1/2 would mean every 2 seconds.
  const [progress, setProgress] = useThrottle(() => {
    const player = playerRef?.current;
    if (player) {
      return round(
        ((player.state.currentTime || 0) / (player.state.duration || 1)) * 100,
        2
      );
    }
    return 0;
  }, 1 / 2);

  useEffect(() => {
    return playerRef?.current?.subscribe(({ currentTime, duration }) => {
      setProgress(round((currentTime / duration) * 100, 2));
    });
  }, [playerRef, setProgress]);

  return (
    <EntityIcon
      {...props}
      playing={playing}
      progress={progress || props.progress}
    />
  );
}

export function OutlineTreeItemIcon(props: OutlineTreeItemIconProps) {
  return props.playerRef?.current ? (
    <EntityIconWithPlayerRef {...props} />
  ) : (
    <EntityIcon {...props} />
  );
}
