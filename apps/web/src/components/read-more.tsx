'use client';

import { Trans } from '@lingui/macro';
import { Link } from '@mui/material';
import {
  ShowMore,
  ShowMoreProps,
  type ShowMoreRef,
  type ShowMoreToggleLinesFn
} from '@re-dev/react-truncate';
import { useRef } from 'react';

type ReadMoreProps = ShowMoreProps & { lines: number }

export function ReadMore(props: ReadMoreProps) {
  const ref = useRef<ShowMoreRef>(null);

  const toggleLines: ShowMoreToggleLinesFn = (event) => {
    ref.current?.toggleLines(event);
  };

  return (
    <ShowMore
      // @ts-ignore
      ref={ref}
      more={
        <>
          ...{' '}
          <Link variant="body2" onClick={toggleLines}>
            <Trans id="common.readMore">Read more</Trans>
          </Link>
        </>
      }
      less={
        <Link variant="body2" onClick={toggleLines}>
          <Trans id="common.readLess">Read less</Trans>
        </Link>
      }
      {...props}
    />
  );
}
