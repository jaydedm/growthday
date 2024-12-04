'use client';

import { authStore } from '@/stores/auth-store';
import { Collapse } from '@mui/material';
import { styled } from '@mui/material/styles';
import { CampaignStep1 } from './campaign-step-1';
import { CampaignStep2 } from './campaign-step-2';
import { Trans } from '@lingui/macro';
import { useLingui } from '@lingui/react';
import Box from '@mui/material/Box';
import Link from '@mui/material/Link';
import Typography from '@mui/material/Typography';
import { useBoolean } from 'usehooks-ts';
import { usePurchaseProducts } from '../../../../../../api/purchase';
import { isMembershipProduct } from '@/api/purchase/utils';
import { Product } from '@/api/payments/types';
import { campaignStore } from '../store/campaign-store';
import {
  skipOnboarding,
  isFreeCampaign,
  getMarketingReferralCookie
} from '../utils';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { CampaignOfferingStack, Offering } from '../api/types';
import { useGetOfferingStack, useStreamingGetCampaign } from '../api/get';

const Container = styled(Box)(({ theme: { breakpoints } }) => ({
  display: 'flex',
  flexDirection: 'column',
  gap: 12,
  [breakpoints.up('sm')]: {
    gap: 16
  },
  [breakpoints.up('md')]: {
    gap: 24
  }
}));

export type CampaignPageContentProps = {
  slug: string;
};

const formId = 'campaign-form';

export function CampaignPageContent({ slug }: CampaignPageContentProps) {
  const { data: campaign } = useStreamingGetCampaign(slug);
  const router = useRouter();
  const pathname = usePathname();
  const isSignedIn = authStore.useTracked.isSignedIn();
  const { i18n } = useLingui();

  const offeringStack = campaign?.offeringStack as CampaignOfferingStack;
  const mainOffering = offeringStack?.offering as Offering;
  const orderBump = offeringStack?.orderBump as Offering;
  const isFree = isFreeCampaign(mainOffering);
  const marketingData = getMarketingReferralCookie();
  const purchaseProducts = usePurchaseProducts({
    parent_id: 'Campaign Page',
    marketingData
  });
  const [isOrderBumpSelected, setIsOrderBumpSelected] = useState(false);

  const { value: isExpanded, setTrue: setExpanded } = useBoolean(
    isFree || isSignedIn
  );
  const [email, setEmail] = useState('');
  useEffect(() => {
    if (isFree) {
      setExpanded();
    }
  }, [isFree, setExpanded]);

  // Lazy load upsells for speeding up upsells on next page
  useGetOfferingStack(slug);

  const handleFinish = () => {
    analytics.track('Campaign Flow Complete', {
      element_id: 'campaign-flow',
      type: 'FLOW',
      parent_id: 'Campaign Page',
      context: {
        offeringId: mainOffering?.id,
        campaignId: campaign?.id,
        offeringStackId: campaign?.offeringStackId,
        offeringName: mainOffering?.readableTitle,
        hasUpsell: !!campaign?.offeringStack.upsell,
        hasOrderBump: !!orderBump,
        orderBumpSelected: isOrderBumpSelected,
        orderBumpId: orderBump?.id,
        nextStep: campaign?.offeringStack.upsell ? 'UPSELL' : 'HOME',
        campaign_data: {
          ...marketingData,
          offeringId: mainOffering?.id,
          campaignId: campaign?.id,
          offeringStackId: campaign?.offeringStackId
        }
      }
    });
    if (campaign?.offeringStack.upsell) {
      router.replace(pathname + '/upsell');
    } else {
      router.replace('/');
    }
  };

  const handleAfterSubmit = async (offeringId: string, product: Product) => {
    if (campaign) {
      try {
        campaignStore.set.loading(true);
        const orderBumpProduct = orderBump?.products?.[0]?.product;

        await purchaseProducts(
          [
            { offeringId, product },
            ...(isOrderBumpSelected && orderBumpProduct
              ? [
                  {
                    offeringId,
                    product: orderBumpProduct
                  }
                ]
              : [])
          ],
          { campaignId: campaign.id, offeringStackId: campaign.offeringStackId }
        );

        if (isMembershipProduct(product)) {
          skipOnboarding();
        }

        handleFinish();
      } catch (e) {
        campaignStore.set.loading(false);
      }
    }
  };

  const handleLinkClick = (linkType: 'terms' | 'privacy') => {
    analytics.track('Click', {
      element_id: `${linkType}-link`,
      type: 'BUTTON',
      parent_id: 'Campaign Page'
    });
  };

  if (!mainOffering) {
    // TODO: 404 page
    return null;
  }

  return (
    <Container
      sx={{
        maxWidth: 560,
        marginX: 'auto',
        pb: 4
      }}
    >
      <Collapse in={!isExpanded} mountOnEnter unmountOnExit>
        <Container>
          <CampaignStep1
            formId={formId}
            onNext={(email) => {
              setEmail(email);
              setExpanded();
            }}
          />
        </Container>
      </Collapse>
      <Collapse in={isExpanded} mountOnEnter unmountOnExit>
        <Container>
          <CampaignStep2
            email={email}
            formId={formId}
            isFree={isFree}
            offering={mainOffering}
            afterSubmit={handleAfterSubmit}
            orderBump={orderBump}
            setIsOrderBumpSelected={setIsOrderBumpSelected}
          />
        </Container>
      </Collapse>
      <Typography textAlign="center" color="text.secondary" variant="caption">
        <Trans id="campaign.spam-warning">
          You&apos;re one step away from extraordinary growth in your life.
          Unsubscribe anytime. By registering, you agree to our{' '}
          <Link
            target="_blank"
            href="https://www.growthday.com/terms"
            aria-label={i18n.t('campaign.aria.terms-of-use')}
            onClick={() => handleLinkClick('terms')}
          >
            terms of use
          </Link>{' '}
          and{' '}
          <Link
            target="_blank"
            href="https://www.growthday.com/privacy"
            aria-label={i18n.t('campaign.aria.privacy-policy')}
            onClick={() => handleLinkClick('privacy')}
          >
            privacy policy
          </Link>
          .
        </Trans>
      </Typography>
    </Container>
  );
}
