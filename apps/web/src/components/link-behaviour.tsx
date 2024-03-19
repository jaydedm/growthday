'use client';

import NextLink, { LinkProps as NextLinkProps } from 'next/link';
import { ForwardedRef, forwardRef, MouseEvent } from 'react';

function LinkBehaviourInternal(
  props: NextLinkProps,
  ref: ForwardedRef<HTMLAnchorElement>
) {
  if (!props.href) {
    const preventDefault = (event: MouseEvent) => event.preventDefault();
    return (
      <a
        ref={ref}
        onClick={preventDefault}
        {...props}
        href="javascript:void(0)"
      />
    );
  }
  return <NextLink ref={ref} {...props} />;
}

export const LinkBehaviour = forwardRef(LinkBehaviourInternal);
