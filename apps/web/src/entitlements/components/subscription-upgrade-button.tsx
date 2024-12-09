'use client';

import { useStreamingUserSubscriptions } from '@/api/payments/client';
import { MASTERY_ENTITLEMENT } from '@/entitlements/constants';
import { useUpsellOffering } from '@/entitlements/hooks/use-upsell-offering';
import { Trans } from '@lingui/macro';
import Button, { ButtonProps } from '@mui/material/Button';

export type UpsellButtonProps = ButtonProps & {
  id: string;
  parentId: string;
  hideIfEntitled?: boolean;
};

export function SubscriptionUpgradeButton({
  id,
  parentId,
  hideIfEntitled,
  ...buttonProps
}: UpsellButtonProps) {
  const {
    active: { memberships }
  } = useStreamingUserSubscriptions();
  const { showUpsell, isEntitled } = useUpsellOffering({
    requiredEntitlements: [MASTERY_ENTITLEMENT]
  });

  if (isEntitled && hideIfEntitled) return null;

  const hasPurchaseMembership = memberships.length > 0;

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
      {...buttonProps}
      sx={[
        { whiteSpace: 'nowrap' },
        ...(Array.isArray(buttonProps.sx) ? buttonProps.sx : [buttonProps.sx])
      ]}
    >
      {buttonProps.children ||
        (hasPurchaseMembership ? (
          <Trans id="entitlments.button.changePlan">Change Plan</Trans>
        ) : (
          <Trans id="entitlments.button.buyPlan">Buy Plan</Trans>
        ))}
    </Button>
  );
}
