import { Link, Tooltip } from '@mui/material';
import { TruncatedTypography } from './truncated-typography';

export type NoteHeaderSubtitleProps = {
  subtitle: string;
  href: string;
}

export function NoteHeaderSubtitle({ subtitle, href }: NoteHeaderSubtitleProps) {
  return (
    <>
      <Tooltip title={subtitle} placement="top-start">
        <Link href={href}>
          <TruncatedTypography variant="body1">
            {subtitle}
          </TruncatedTypography>
        </Link>
      </Tooltip>
    </>
  );
}
