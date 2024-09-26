import { Trans } from '@lingui/macro';
import { Link } from '@mui/material';
import Typography from '@mui/material/Typography';
import Grid from '@mui/material/Unstable_Grid2';
import ArrowForwardOutlinedIcon from '@mui/icons-material/ArrowForwardOutlined';

export function AmbassadorGuidelines() {
  return (
    <>
      <Grid xs={12} md={8.5} lg={9.5}>
        <Typography variant="body2">
          <Trans id="leaderboard.ambassador.guidelineDescription">
            Get 40% commission for referring anyone to GrowthDay via your link!
            <br />
            You will need a Paypal account to receive commissions. Enter it
            below.
          </Trans>
        </Typography>
      </Grid>
      <Grid xs={12} md={3.5} lg={2.5}>
        <Link
          underline="always"
          fontWeight={500}
          href="/settings/referral"
          variant="body2"
        >
          <Trans id="leaderboard.ambassador.guidelineLink">
            Guidelines and Stats
          </Trans>{' '}
          <ArrowForwardOutlinedIcon fontSize="small" />
        </Link>
      </Grid>
    </>
  );
}
