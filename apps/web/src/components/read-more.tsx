'use client';

import { Trans } from '@lingui/macro';
import { Box, Link } from '@mui/material';
import { BoxProps } from '@mui/material/Box';
import { useRef, useCallback } from 'react';
import { useBoolean, useResizeObserver } from 'usehooks-ts';

export type ReadMoreProps = BoxProps & {
  lines?: number;
  maxHeight?: number;
  estimatedLineHeight?: number;
};

export function ReadMore({
  maxHeight: maxHeightProp,
  lines = 2,
  estimatedLineHeight = 24,
  ...boxProps
}: ReadMoreProps) {
  const { value: isExpanded, toggle: toggleExpansion } = useBoolean(false);
  const { value: showButton, setValue: setShowButton } = useBoolean(false);
  const contentRef = useRef<HTMLDivElement>(null);

  const maxHeight = maxHeightProp || lines * estimatedLineHeight;

  const checkTruncation = useCallback(() => {
    if (contentRef.current) {
      const shouldShowButton = contentRef.current.scrollHeight > maxHeight;
      setShowButton(shouldShowButton);
    }
  }, [maxHeight, setShowButton]);

  useResizeObserver({
    ref: contentRef,
    onResize: checkTruncation
  });

  return (
    <>
      <Box
        {...boxProps}
        ref={contentRef}
        sx={[
          {
            maxHeight: !isExpanded ? maxHeight : 'none',
            overflow: 'hidden'
          },
          ...(Array.isArray(boxProps?.sx) ? boxProps.sx : [boxProps?.sx])
        ]}
      />

      {showButton && (
        <Link variant="body2" onClick={toggleExpansion}>
          {isExpanded ? (
            <Trans id="common.readLess">Read less</Trans>
          ) : (
            <Trans id="common.readMore">Read more</Trans>
          )}
        </Link>
      )}
    </>
  );
}
