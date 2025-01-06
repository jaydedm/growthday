'use client';

import { useStreamingUserSubscriptions } from '@/api/payments/client';
import { useUpsellOffering } from '@/entitlements/hooks/use-upsell-offering';
import { Trans } from '@lingui/macro';
import Button, { ButtonProps } from '@mui/material/Button';
import { useEffect } from 'react';
import { Entitlement } from '../enums';

export type UpsellButtonProps = ButtonProps & {
  id: string;
  parentId: string;
};

export function SubscriptionUpgradeButton({
  id,
  parentId,
  ...buttonProps
}: UpsellButtonProps) {
  const {
    active: { memberships }
  } = useStreamingUserSubscriptions();

  const { showUpsell } = useUpsellOffering({
    requiredEntitlements: [Entitlement.MASTERY]
  });

  const hasPurchaseMembership = memberships.length > 0;

  useEffect(() => {
    const hash = window.location.hash.slice(1);
    if (hash === 'change-subscription') {
      showUpsell(true);
    }
  }, [showUpsell]);

  return (
    <Button
      id={id}
      data-testid={id}
      onClick={() => {
        analytics.track('Click', {
          element_id: id,
          parent_id: parentId,
          type: 'BUTTON'
        });
        showUpsell(true);
      }}
      variant={hasPurchaseMembership ? 'outlined' : 'contained'}
      sx={{ whiteSpace: 'nowrap' }}
      {...buttonProps}
    >
      {hasPurchaseMembership ? (
        <Trans id="entitlments.button.changePlan">Change Plan</Trans>
      ) : (
        <Trans id="entitlments.button.buyPlan">Buy Plan</Trans>
      )}
    </Button>
  );
}
