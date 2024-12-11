'use client';

import { useRouter } from '@/hooks/use-router';
import { ConfirmNavigationContext } from '@/providers/confirm-navigation-provider';
import NextLink, { LinkProps as NextLinkProps } from 'next/link';
import {
  ForwardedRef,
  forwardRef,
  MouseEvent,
  useCallback,
  useContext
} from 'react';

function LinkBehaviourInternal(
  props: NextLinkProps,
  ref: ForwardedRef<HTMLAnchorElement>
) {
  const [shouldConfirm] = useContext(ConfirmNavigationContext);
  const router = useRouter();

  const handleClick = useCallback(
    (event: MouseEvent<HTMLAnchorElement>) => {
      if (shouldConfirm) {
        // Delegate to router for confirmation
        event.preventDefault();
        const url = props.href.toString();
        if (props.replace) {
          router.replace(url);
        } else {
          router.push(url);
        }
      }
      props.onClick?.(event);
    },
    [props, router, shouldConfirm]
  );

  if (!props.href) {
    const preventDefault = (event: MouseEvent<HTMLAnchorElement>) => {
      event.preventDefault();
      props.onClick?.(event);
    };
    return <a ref={ref} {...props} href="#!" onClick={preventDefault} />;
  }
  return (
    <NextLink
      ref={ref}
      {...props}
      onClick={handleClick}
      data-prevent-nprogress={shouldConfirm}
    />
  );
}

export const LinkBehaviour = forwardRef(LinkBehaviourInternal);
