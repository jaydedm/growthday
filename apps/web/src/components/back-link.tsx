import { Trans } from '@lingui/macro';
import { ChevronLeft } from '@mui/icons-material';
import Link, { LinkProps } from '@mui/material/Link';

export function BackLink({ children, ...props }: LinkProps) {
  return (
    <Link variant="body2" {...props}>
      <ChevronLeft fontSize="small" />
      {children ? children : <Trans id="commong.backLink">Back</Trans>}
    </Link>
  );
}
