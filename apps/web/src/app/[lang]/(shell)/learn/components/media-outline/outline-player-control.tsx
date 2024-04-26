import PauseRoundedIcon from '@mui/icons-material/PauseRounded';
import PlayArrowRoundedIcon from '@mui/icons-material/PlayArrowRounded';
import { MediaPlayerInstance, useMediaState } from '@vidstack/react';
import { RefObject } from 'react';

export type OutlinePlayerControlProps = {
  playerRef: RefObject<MediaPlayerInstance>;
};

export function OutlinePlayerControl({ playerRef }: OutlinePlayerControlProps) {
  const playing = useMediaState('playing', playerRef);
  console.log('playing', playing);
  return <>{playing ? <PauseRoundedIcon /> : <PlayArrowRoundedIcon />}</>;
}
