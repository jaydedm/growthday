import { Trans } from '@lingui/macro';
import { useLingui } from '@lingui/react';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import referralBackgroundLeftImage from '@/assets/images/referral-background-left.webp';
import referralBackgroundRightImage from '@/assets/images/referral-background-right.webp';
import Image from 'next/image';

export function ReferralHeader() {
  const { i18n } = useLingui();
  return (
    <Box position="relative">
      <Box
        sx={{ marginLeft: { xs: -2, md: -4 } }}
        width="50%"
        left={0}
        top={0}
        bottom={0}
        position="absolute"
        zIndex={0}
      >
        <Image
          fill
          style={{
            objectFit: 'contain',
            objectPosition: 'left center'
          }}
          src={referralBackgroundLeftImage}
          alt={i18n.t({
            id: 'referral.header.backgroundImage.leftAlt',
            message: 'Referral header left background image'
          })}
        />
      </Box>
      <Box
        sx={{ marginRight: { xs: -2, md: -4 } }}
        width="50%"
        right={0}
        top={0}
        bottom={0}
        position="absolute"
        zIndex={0}
      >
        <Image
          fill
          style={{
            objectFit: 'contain',
            objectPosition: 'right center'
          }}
          src={referralBackgroundRightImage}
          alt={i18n.t({
            id: 'referral.header.backgroundImage.rightAlt',
            message: 'Referral header right background image'
          })}
        />
      </Box>
      <Stack
        position="relative"
        alignItems="center"
        textAlign="center"
        direction="column"
      >
        <Stack spacing={3} maxWidth={440} direction="column">
          <Paper
            sx={{ backgroundImage: 'var(--mui-overlays-1)' }}
            elevation={0}
          >
            <Typography color="secondary.main" fontWeight="bold">
              <Trans id="referral.header.title">REFERRAL PROGRAM</Trans>
            </Typography>
            <Typography variant="h6" fontWeight="bold">
              <Trans id="referral.header.heading">
                Share GrowthDay with a friend
              </Trans>
            </Typography>
            <Typography>
              <Trans id="referral.header.subHeading">
                Earn Commissions for Referring Your Friends, Team and Family to
                GrowthDay!
              </Trans>
            </Typography>
          </Paper>
          <Card>
            <CardContent>
              <Typography fontWeight="bold">
                <Trans id="referral.recurring.heading">
                  You&apos;ll Earn 25% Recurring Commission on These Referred
                  Member Levels:
                </Trans>
              </Typography>

              <Typography>
                <Trans id="referral.recurring.subscription1">
                  GrowthDay Pro Monthly: $29/mo
                </Trans>
              </Typography>
              <Typography>
                <Trans id="referral.recurring.subscription2">
                  GrowthDay Mastery Monthly: $49/mo
                </Trans>
              </Typography>
            </CardContent>
          </Card>
          <Card>
            <CardContent>
              <Typography fontWeight="bold">
                <Trans id="referral.firstOrder.heading">
                  You&apos;ll Earn 25% First Order Commission on These Referred
                  Member Levels:
                </Trans>
              </Typography>

              <Typography>
                <Trans id="referral.firstOrder.subscription1">
                  GrowthDay Pro Annual: $299/year
                </Trans>
              </Typography>
              <Typography>
                <Trans id="referral.firstOrder.subscription2">
                  GrowthDay Mastery Annual: $499/year
                </Trans>
              </Typography>
            </CardContent>
          </Card>
        </Stack>
      </Stack>
    </Box>
  );
}
