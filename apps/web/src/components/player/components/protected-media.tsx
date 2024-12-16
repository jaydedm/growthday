'use client'

import { Children, ReactNode, isValidElement, cloneElement, useMemo, useEffect } from 'react';
import { Trans } from '@lingui/macro';
import { Box, Button } from '@mui/material';
import { EntityItem, ParentEntityItem } from '@/api/entities/types';
import { EntityType } from '@/__generated__/API';
import { useUpsellOffering } from '@/entitlements/hooks/use-upsell-offering';
import { Entitlement } from '@/entitlements/enums';

export type ProtectedMediaProps = {
  entity: EntityItem;
  children: ReactNode;
  parentEntity?: ParentEntityItem;
}

export function ProtectedMedia({ entity, children, parentEntity }: ProtectedMediaProps) {

  const entityToCheckEntitlements = useMemo(() => {
    if (
      entity.requiredEntitlements
      && entity.requiredEntitlements.length > 0
    ) {
      return entity;
    }
    if (
      parentEntity?.requiredEntitlements
      && parentEntity.requiredEntitlements.length > 0
    ) {
      return parentEntity;
    }
  }, [entity, parentEntity]);

  const requiredEntitlements = useMemo(() => {
    return entityToCheckEntitlements?.requiredEntitlements as string[] || [];
  }, [entityToCheckEntitlements?.requiredEntitlements]);

  const { isEntitled, showUpsell, isLoading } = useUpsellOffering({
    requiredEntitlements
  });

  const childrenWithProps = useMemo(() => {
    return Children.map(children, child => {
      if (
        isValidElement<{ bricked: boolean; disableMiniPlayer: boolean; }>(child)
        && typeof child.type !== 'string'
      ) {
        return cloneElement(child, {
          bricked: !isEntitled || undefined,
          disableMiniPlayer: !isEntitled || undefined
        });
      }
      return child;
    });
  }, [isEntitled, children]);

  if (isLoading) return children;

  return (
    <>
      <Box position="relative" width="100%">
        {isEntitled === false && (
          <Box
            sx={{
              position: 'absolute',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
              alignItems: 'center',
              width: '100%',
              height: '100%',
              backgroundColor: !isEntitled && entity.entityType !== EntityType.DAILYFIRE ? 'rgba(0,0,0,0.8) !important' : undefined,
              zIndex: 999
            }}
          >
            <Button
              onClick={() => showUpsell()}
            >
              <Trans id="common.upgrade-your-plan">
                Upgrade Your Plan
              </Trans>
            </Button>
          </Box>
        )}
        {childrenWithProps}
      </Box>
    </>
  )
}
