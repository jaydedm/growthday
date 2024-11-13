'use client'

import { useEffect, useState, useRef, useCallback } from 'react';
import { Trans } from '@lingui/macro';
import { useMediaPlayer, useMediaStore, useMediaRemote } from '@vidstack/react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import { useUserEntitlements } from '@/hooks/use-user-entitlements';

type BrickedProps = {
  requiredEntitlements?: string[];
  enforceEntitlementsAt?: number;
}

export function Bricked({ requiredEntitlements, enforceEntitlementsAt }: BrickedProps) {
  const [bricked, setBricked] = useState<boolean>(false);
  const player = useMediaPlayer();
  const remote = useMediaRemote();
  const { playing: isPlaying } = useMediaStore();

  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const { entitlements } = useUserEntitlements();
  const entitlementsRef = useRef<typeof entitlements>();
  const isUltraUser = Object.keys(entitlements || {}).includes('06_ULTRA');
  const isCHPCUser = Object.keys(entitlements || {}).includes('03_CHPC');
  const cutoffTime = 60 * 5;

  const entitlementsValid = useCallback(() => {
    const userEntitlements = Object.keys(entitlementsRef.current || {});
    const required = requiredEntitlements || [];
    const missingEntitlements: string[] = [];
    for (const requiredEntitlement of required) {
      if (!userEntitlements.includes(requiredEntitlement)) {
        missingEntitlements.push(requiredEntitlement);
      }
    }
    if (!missingEntitlements.length) {
      return true;
    } else {
      return false;
    }
  }, [requiredEntitlements]);

  const onInterval = useCallback(() => {
    if (enforceEntitlementsAt) {
      const mediaCurrentTime = player?.currentTime || 0;
      // if a user is Ultra or CHPC, set enforce entitlements time to now
      const brickAtTime = (isUltraUser || isCHPCUser) ? 0 : enforceEntitlementsAt;
      const isTimeToBrick = mediaCurrentTime >= brickAtTime;
      const entitlementsAreValid = entitlementsValid();
      const shouldBrick = isTimeToBrick && !entitlementsAreValid;
      if (shouldBrick) {
        setBricked(true);
        const muteButtonElement = player?.el?.querySelector('.vds-mute-button') as HTMLButtonElement;
        if (muteButtonElement) {
          const shouldBrickAudio = player?.currentTime && player.currentTime >= cutoffTime;
          if (shouldBrickAudio) {
            remote.mute();
            muteButtonElement.classList.add('hidden');
          } else {
            remote.unmute();
            muteButtonElement.classList.remove('hidden');
          }
        }
      } else {
        setBricked(false);
      }
    }
  }, [
    enforceEntitlementsAt,
    entitlementsValid,
    player?.currentTime,
    isUltraUser,
    isCHPCUser,
    cutoffTime,
    player?.el,
    remote
  ]);

  const handlePlay = useCallback(() => {
    onInterval();
    intervalRef.current = setInterval(onInterval, 1000);
  }, [onInterval]);

  const handlePause = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
    }
  }, [])

  useEffect(() => {
    entitlementsRef.current = entitlements;
  }, [entitlements])

  useEffect(() => {
    if (isPlaying) {
      handlePlay();
    } else {
      handlePause();
    }
  }, [isPlaying, handlePlay, handlePause])

  useEffect(() => () => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
    }
  }, []);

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
            color: 'white',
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
                  Feeling inspired?<br />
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

              <Box display="flex" flexDirection="row" flexGrow={1} justifyContent="center" sx={{ mt: 2 }}>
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
};
