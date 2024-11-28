'use client';

import { AspectRatio } from '@/components/aspect-ratio';
import { Trans } from '@lingui/macro';
import TabContext from '@mui/lab/TabContext';
import TabList from '@mui/lab/TabList';
import TabPanel from '@mui/lab/TabPanel';
import { Box, Card, CardContent, CardHeader, Stack } from '@mui/material';
import Skeleton from '@mui/material/Skeleton';
import Tab from '@mui/material/Tab';
import Typography from '@mui/material/Typography';
import range from 'lodash-es/range';
import { Fragment, Suspense, useState } from 'react';
import { MyPurchases } from './my-purchases';

function PurchasesSkeleton() {
  const skeletonCard = (
    <Card variant="outlined">
      <Stack spacing={0}>
        <Box flexShrink={0} width={200} p={1.5}>
          <AspectRatio>
            <Skeleton
              sx={{ width: '100%', height: '100%' }}
              variant="rounded"
            />
          </AspectRatio>
        </Box>

        <Stack direction="column" spacing={0} flex={1}>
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
          <CardContent sx={{ pt: 0.25, '&:last-child': { pb: 0 } }}>
            <Typography variant="body2" color="text.secondary" flex={1}>
              <Skeleton variant="text" width="90%" />
              <Skeleton variant="text" width="70%" />
              <Skeleton variant="text" width="80%" />
            </Typography>
          </CardContent>
        </Stack>
      </Stack>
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
    <Stack direction="column" spacing={2}>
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
        </TabList>
        <TabPanel sx={{ p: 0 }} value="purchases">
          <Suspense fallback={<PurchasesSkeleton />}>
            <MyPurchases />
          </Suspense>
        </TabPanel>
      </TabContext>
    </Stack>
  );
}
