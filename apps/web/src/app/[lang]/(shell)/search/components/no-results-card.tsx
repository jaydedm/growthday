import { Trans } from '@lingui/macro';
import { Card, CardContent, Typography } from '@mui/material';

export const NoResultsCard = ({ searchTerm }: { searchTerm: string }) => (
  <Card>
    <CardContent>
      <Typography gutterBottom variant="h5" fontWeight={600}>
        {searchTerm ? (
          <Trans id="search.notResultsTitle">
            We couldn&apos;t find results for &quot;{searchTerm}&quot;
          </Trans>
        ) : (
          <Trans id="search.noQueryTitle">You have to type a search term</Trans>
        )}
      </Typography>
      <Typography>
        <Trans id="search.notResultsSubtitle">
          Search again or browse from our popular topics and courses
        </Trans>
      </Typography>
    </CardContent>
  </Card>
);
