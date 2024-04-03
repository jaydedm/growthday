import { Trans } from '@lingui/macro';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Typography from '@mui/material/Typography';

export function NoResultsQuery({ query }: { query: string }) {
  return (
    <Card>
      <CardContent>
        <Typography gutterBottom variant="h5" fontWeight={600}>
          <Trans id="search.notResultsTitle">
            We couldn&apos;t find results for {query}
          </Trans>
        </Typography>
        <Typography>
          <Trans id="search.notResultsSubtitle">
            Search again or browse from our popular topics and courses below
          </Trans>
        </Typography>
      </CardContent>
    </Card>
  );
}
