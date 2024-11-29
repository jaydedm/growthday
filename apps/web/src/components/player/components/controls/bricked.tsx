'use client';

import { EntityType } from '@/__generated__/API';
import { useUpsellOffering } from '@/entitlements/hooks/use-upsell-offering';
import { useUpdatedValue } from '@/hooks/use-updated-value';
import { useEffect, useState, useRef, useCallback } from 'react';
import { Trans } from '@lingui/macro';
import { useMediaPlayer, useMediaStore, useMediaRemote } from '@vidstack/react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';

type BrickedProps = {
  requiredEntitlements?: string[];
  enforceEntitlementsAt?: number;
  entityId?: string;
  entityType?: EntityType;
};

const cutoffTime = 60 * 5;

export function Bricked({
  requiredEntitlements,
  enforceEntitlementsAt,
  entityId,
  entityType
}: BrickedProps) {
  const [bricked, setBricked] = useState<boolean>(false);
  const player = useMediaPlayer();
  const remote = useMediaRemote();
  const { playing: isPlaying, live } = useMediaStore();

  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  const { isUltraOrCHPCUser, isEntitled, showUpsell } = useUpsellOffering({
    requiredEntitlements,
    entityId,
    entityType
  });

  const entitlementsRef = useUpdatedValue({ isUltraOrCHPCUser, isEntitled });

  const onInterval = useCallback(() => {
    if (enforceEntitlementsAt) {
      const mediaCurrentTime = player?.currentTime || 0;
      // if a user is Ultra or CHPC, set enforce entitlements time to now
      const brickAtTime = entitlementsRef.current.isUltraOrCHPCUser
        ? 0
        : enforceEntitlementsAt;
      const isTimeToBrick = mediaCurrentTime >= brickAtTime;
      const entitlementsAreValid = entitlementsRef.current.isEntitled;
      const shouldBrick = isTimeToBrick && !entitlementsAreValid;
      if (shouldBrick) {
        setBricked(true);
        const muteButtonElement = player?.el?.querySelector(
          '.vds-mute-button'
        ) as HTMLButtonElement;
        const playButtonElement = player?.el?.querySelector(
          '.vds-play-button:not(.vds-big-play-button)'
        );
        const bigPlayButtonElement = player?.el?.querySelector(
          '.vds-big-play-button'
        );

        const shouldBrickAudio =
          player?.currentTime && player.currentTime >= cutoffTime;

        if (shouldBrickAudio) {
          remote.mute();
          if (muteButtonElement) {
            muteButtonElement.classList.add('hidden');
          }
          // when in live mode, disable the play buttons
          if (live && playButtonElement && bigPlayButtonElement) {
            playButtonElement.classList.add('hidden');
            bigPlayButtonElement.classList.add('hidden');
          }
        } else {
          remote.unmute();
          if (muteButtonElement) {
            muteButtonElement.classList.remove('hidden');
          }
        }
      } else {
        setBricked(false);
      }
    }
  }, [
    enforceEntitlementsAt,
    player?.currentTime,
    player?.el,
    entitlementsRef,
    remote,
    live
  ]);

  const handlePlay = useCallback(() => {
    onInterval();
    intervalRef.current = setInterval(onInterval, 1000);
  }, [onInterval]);

  const handlePause = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
    }
  }, []);

  useEffect(() => {
    if (isPlaying) {
      handlePlay();
    } else {
      handlePause();
    }
  }, [isPlaying, handlePlay, handlePause]);

  useEffect(
    () => () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    },
    []
  );

  return (
    <>
      {bricked && (
        <Box
          className="bricked-overlay"
          sx={{
            position: 'absolute',
            left: '0',
            top: '0',
            width: '100%',
            backgroundColor: 'rgba(0, 0, 0, 0.9)',
            color: 'white'
          }}
        >
          <Box
            className="bricked-overlay-container"
            display="flex"
            height="100%"
            width="100%"
            sx={{
              alignItems: 'center',
              justifyContent: 'center'
            }}
          >
            <Box
              maxWidth="80%"
              display="flex"
              flexDirection="column"
              justifyItems="center"
            >
              <Typography
                className="bricked-overlay-title"
                fontWeight="600"
                textAlign="center"
              >
                <Trans id="bricked.title">
                  Feeling inspired?
                  <br />
                  Get the full experience!
                </Trans>
              </Typography>

              <Typography
                className="brick-overlay-description"
                fontWeight="600"
                textAlign="center"
                sx={{ mt: 2 }}
              >
                <Trans id="bricked.description">
                  Upgrade to Mastery to continue.
                </Trans>
              </Typography>

              <Box
                display="flex"
                flexDirection="row"
                flexGrow={1}
                justifyContent="center"
                sx={{ mt: 2 }}
                onClick={() => showUpsell()}
              >
                <Button>
                  <Trans id="bricked.upgrade-button-text">
                    Upgrade to Mastery
                  </Trans>
                </Button>
              </Box>
            </Box>
          </Box>
        </Box>
      )}
    </>
  );
}
