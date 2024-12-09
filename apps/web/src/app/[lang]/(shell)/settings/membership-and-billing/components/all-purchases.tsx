'use client';

import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import { GiftPurchases } from './gift-purchases';
import { Trans } from '@lingui/macro';
import TabContext from '@mui/lab/TabContext';
import TabList from '@mui/lab/TabList';
import TabPanel from '@mui/lab/TabPanel';
import { Card, CardContent, CardHeader, Stack } from '@mui/material';
import Skeleton from '@mui/material/Skeleton';
import Tab from '@mui/material/Tab';
import Typography from '@mui/material/Typography';
import range from 'lodash-es/range';
import { Fragment, Suspense, useState } from 'react';
import { MyPurchases } from './my-purchases';
import CardGiftcardIcon from '@mui/icons-material/CardGiftcard';

function PurchasesSkeleton() {
  const skeletonCard = (
    <Card variant="outlined">
      <CardHeader
        title={
          <Skeleton
            sx={{ display: 'inline-block', maxWidth: '100%' }}
            variant="rounded"
            width={200}
          />
        }
        titleTypographyProps={{
          variant: 'h6',
          fontWeight: 600
        }}
        sx={{ pb: 0.25 }}
      />
      <CardContent sx={{ pt: 0.25, '&:last-child': { pb: 2 } }}>
        <Typography variant="body2" color="text.secondary" flex={1}>
          <Skeleton variant="text" width="90%" />
          <Skeleton variant="text" width="70%" />
          <Skeleton variant="text" width="80%" />
        </Typography>
      </CardContent>
    </Card>
  );

  return (
    <Stack direction="column" spacing={2}>
      {range(4).map((index) => (
        <Fragment key={index}>{skeletonCard}</Fragment>
      ))}
    </Stack>
  );
}

export function AllPurchases() {
  const [tab, setTab] = useState<'purchases' | 'gifts'>('purchases');

  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        gap: 2,
        position: 'relative'
      }}
    >
      <TabContext value={tab}>
        <TabList
          sx={{
            borderBottomWidth: 1,
            borderBottomStyle: 'solid',
            borderBottomColor: 'divider'
          }}
          onChange={(_event, value) => setTab(value)}
        >
          <Tab
            disableRipple
            sx={{ px: 1 }}
            value="purchases"
            label={
              <Trans id="settings.membership-and-billing.myPurchasesTab">
                My Purchases
              </Trans>
            }
          />
          <Tab
            disableRipple
            sx={{ px: 1 }}
            value="gifts"
            label={
              <Trans id="settings.membership-and-billing.giftSubscriptionTab">
                Gift Purchases
              </Trans>
            }
          />
        </TabList>
        <Button
          color="secondary"
          href="/settings/gift"
          size="small"
          startIcon={<CardGiftcardIcon />}
          sx={{
            position: 'absolute',
            top: 8,
            right: 0,
            zIndex: 1,
            borderRadius: 1
          }}
        >
          <Trans id="settings.membership-and-billing.buyMoreGiftsButton">
            Buy more Gifts
          </Trans>
        </Button>
        <TabPanel sx={{ p: 0 }} value="purchases">
          <Suspense fallback={<PurchasesSkeleton />}>
            <MyPurchases />
          </Suspense>
        </TabPanel>
        <TabPanel sx={{ p: 0 }} value="gifts">
          <Suspense fallback={<PurchasesSkeleton />}>
            <GiftPurchases />
          </Suspense>
        </TabPanel>
      </TabContext>
    </Box>
  );
}
