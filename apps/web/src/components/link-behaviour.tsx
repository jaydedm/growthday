'use client';

import NextLink, { LinkProps as NextLinkProps } from 'next/link';
import { ForwardedRef, forwardRef, MouseEvent } from 'react';

function LinkBehaviourInternal(
  props: NextLinkProps,
  ref: ForwardedRef<HTMLAnchorElement>
) {
  if (!props.href) {
    const preventDefault = (event: MouseEvent<HTMLAnchorElement>) => {
      event.preventDefault();
      props.onClick?.(event);
    };
    return <a ref={ref} {...props} href="#!" onClick={preventDefault} />;
  }
  return <NextLink ref={ref} {...props} />;
}

export const LinkBehaviour = forwardRef(LinkBehaviourInternal);
