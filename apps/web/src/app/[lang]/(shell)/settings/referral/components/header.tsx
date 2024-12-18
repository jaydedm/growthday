import { Trans } from '@lingui/macro';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

export function ReferralHeader() {
  return (
    <Stack position="relative" direction="column" pb="2rem">
      <Paper sx={{ backgroundImage: 'var(--mui-overlays-1)' }} elevation={0}>
        <Stack direction="column">
          <Typography mt="0" color="secondary.main" fontWeight="bold">
            <Trans id="referral.header.title">Ambassador Program</Trans>
          </Typography>
          <Typography mt="0" variant="h6" fontWeight="bold">
            <Trans id="referral.header.heading">
              Earn 50% Commission Promoting GrowthDay
            </Trans>
          </Typography>
          <Stack spacing={1} pt="1rem" direction="column">
            <Typography fontWeight="bold" marginTop={2}>
              <Trans id="referral.header.subHeading">
                Get paid for promoting GrowthDay!
              </Trans>
            </Typography>
            <ul>
              <li>
                <Typography>
                  <Trans id="referral.header.promotingSteps.item1">
                    Send people your affiliate link on this page to people. When
                    they buy via your link you get paid.
                  </Trans>
                </Typography>
              </li>
              <li>
                <Typography>
                  <Trans id="referral.header.promotingSteps.item2">
                    Just enter your paypal address below (required for us to pay
                    you), and our system will generate your referral link below!
                  </Trans>
                </Typography>
              </li>
              <li>
                <Typography>
                  <Trans id="referral.header.promotingSteps.item3">
                    Promote your link and get 50% recurring commission on our
                    mastery monthly offer ($49/mo) and 50% one-time on our
                    annual offer ($499/yr). [Note: prices vary by location due
                    to sales tax, etc).
                  </Trans>
                </Typography>
              </li>
              <li>
                <Typography>
                  <Trans id="referral.header.promotingSteps.item4">
                    You can see all your results below! You can see how many
                    Clicks you sent to your link, how many leads you&apos;ve got
                    (these are the number of people who have created a GrowthDay
                    account via you at any level, including free trials), and
                    then Paid Subscribers (these are the number of people who
                    purchased and whom you get commissions on). Please note: It
                    can take 3-5 days for a &apos;paid subscriber&apos; to show
                    up below depending on when/where they purchase.
                  </Trans>
                </Typography>
              </li>
            </ul>
          </Stack>
        </Stack>
      </Paper>
      {/* TO BRING BACK WHEN BRENDON RECORDS A NEW VIDEO POST LAUNCH
      <Stack alignItems="center" direction="column" pt="1.5rem">
        <iframe
          src="//fast.wistia.net/embed/iframe/2adqekqxth?seo=true&videoFoam=false"
          title="video title "
          allow="autoplay; fullscreen"
          allowTransparency
          className="wistia_embed"
          name="wistia_embed"
          allowFullScreen
          width="640"
          height="360">
        </iframe>
      </Stack> */}
    </Stack>
  );
}
