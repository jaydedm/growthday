import { Link, Skeleton, Tooltip } from '@mui/material';
import { TruncatedTypography } from './truncated-typography';

export type NoteHeaderTitleProps = {
  loading: boolean;
  title: string;
  href: string;
}

export function NoteHeaderTitle({ loading, title, href }: NoteHeaderTitleProps) {
  return (
    <>
      {loading && (
        <Skeleton variant="text" sx={{ mt: '4px', lineHeight: '32px' }} width={'200px'} />
      )}
      {!loading && (
        <Tooltip title={title} placement="top-start">
          <Link href={href}>
            <TruncatedTypography variant="body1" sx={{ mt: 1 }}>
              {title}
            </TruncatedTypography>
          </Link>
        </Tooltip>
      )}
    </>
  );
}
