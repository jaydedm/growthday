'use client'

import { useEffect, useState, useRef, useCallback } from 'react';
import { Trans } from '@lingui/macro';
import { useLingui } from '@lingui/react';
import { useMediaPlayer, useMediaState } from '@vidstack/react';
import { EntitlementLevel } from '@/api/entities/types';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import { useUserEntitlements } from '@/hooks/use-user-entitlements';

type BrickedProps = {
  requiredEntitlements?: EntitlementLevel[];
  enforceEntitlementsAt?: number;
}

export function Bricked({ requiredEntitlements, enforceEntitlementsAt }: BrickedProps) {
  const [bricked, setBricked] = useState<boolean>(false);
  const [upgradeLevel, setUpgradeLevel] = useState<EntitlementLevel>();
  const player = useMediaPlayer();
  const isPlaying = useMediaState('playing');
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const { entitlements } = useUserEntitlements();
  const entitlementsRef = useRef<typeof entitlements>();
  const { i18n } = useLingui();

  const isUltraUser = Object.keys(entitlements || {}).includes(EntitlementLevel.ULTRA);
  const isCHPCUser = Object.keys(entitlements || {}).includes(EntitlementLevel.CHPC);

  const entitlementsValid = useCallback(() => {
    const userEntitlements = Object.keys(entitlementsRef.current || {});
    const required = requiredEntitlements || [];
    const missingEntitlements: EntitlementLevel[] = [];
    for (const requiredEntitlement of required) {
      if (!userEntitlements.includes(requiredEntitlement)) {
        missingEntitlements.push(requiredEntitlement);
      }
    }
    if (!missingEntitlements.length) {
      return true;
    }

    // for now, all upgrade levels are set to mastery
    if (missingEntitlements.includes(EntitlementLevel.ULTRA)) {
      setUpgradeLevel(EntitlementLevel.MASTERY);
    } else if (missingEntitlements.includes(EntitlementLevel.CHPC)) {
      setUpgradeLevel(EntitlementLevel.MASTERY);
    } else if (missingEntitlements.includes(EntitlementLevel.MASTERY)) {
      setUpgradeLevel(EntitlementLevel.MASTERY);
    } else if (missingEntitlements.includes(EntitlementLevel.PRO)) {
      setUpgradeLevel(EntitlementLevel.MASTERY);
    } else if (
      missingEntitlements.includes(EntitlementLevel.STARTER) ||
      missingEntitlements.includes(EntitlementLevel.AUDIO_COURSES) ||
      missingEntitlements.includes(EntitlementLevel.VIDEO_COURSES)
    ) {
      setUpgradeLevel(EntitlementLevel.MASTERY);
    }

    return false;
  }, [requiredEntitlements]);

  const onInterval = useCallback(() => {
    if (enforceEntitlementsAt) {
      const playerCurrentTime = player?.currentTime || 0;
      // if a user is Ultra or CHPC, set enforce entitlements time to now
      const brickAtTime = (isUltraUser || isCHPCUser) ? 0 : enforceEntitlementsAt;
      const isTimeToBrick = playerCurrentTime >= brickAtTime;
      const entitlementsAreValid = entitlementsValid();
      setBricked(isTimeToBrick && !entitlementsAreValid);
    }
  }, [
    enforceEntitlementsAt,
    entitlementsValid,
    player?.currentTime,
    isUltraUser,
    isCHPCUser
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

  const upgradeLevelLabel = Object.keys(EntitlementLevel)
    .find((key) => EntitlementLevel[key as keyof typeof EntitlementLevel] === upgradeLevel);

  const upgradeLevelFormatted = (level: keyof typeof EntitlementLevel) => {
    switch (level) {
      case 'ULTRA':
        return i18n.t({ id: 'entitlement.ultra', message: 'Ultra' });
      case 'CHPC':
        return i18n.t({ id: 'entitlement.chpc', message: 'CHPC' });
      case 'MASTERY':
        return i18n.t({ id: 'entitlement.mastery', message: 'Mastery' });
      case 'PRO':
        return i18n.t({ id: 'entitlement.pro', message: 'Pro' });
      case 'STARTER':
        return i18n.t({ id: 'entitlement.starter', message: 'Starter' });
    }
  };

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
                  Upgrade to {upgradeLevelFormatted(upgradeLevelLabel as keyof typeof EntitlementLevel)} to continue.
                </Trans>
              </Typography>

              <Box display="flex" flexDirection="row" flexGrow={1} justifyContent="center" sx={{ mt: 2 }}>
                <Button>
                  <Trans id="bricked.upgrade-button-text">
                    Upgrade to {upgradeLevelFormatted(upgradeLevelLabel as keyof typeof EntitlementLevel)}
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
