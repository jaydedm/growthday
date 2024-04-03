import { Trans } from '@lingui/macro';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Typography from '@mui/material/Typography';

export function NoSearchQuery() {
  return (
    <Card>
      <CardContent>
        <Typography gutterBottom variant="h5" fontWeight={600}>
          <Trans id="search.noQueryTitle">You have to type a search term</Trans>
        </Typography>
        <Typography>
          <Trans id="search.noQuerySubtitle">
            Search again or browse from our popular topics and courses below
          </Trans>
        </Typography>
      </CardContent>
    </Card>
  );
}
