'use client';

import facebookLogo from '@/assets/logos/facebook.webp';
import linkedinLogo from '@/assets/logos/linkedin.webp';
import whatsappLogo from '@/assets/logos/whatsapp.webp';
import xLogo from '@/assets/logos/x.webp';
import { snackbarStore } from '@/stores/snackbar-store';
import { useLingui } from '@lingui/react';
import ContentCopyOutlinedIcon from '@mui/icons-material/ContentCopyOutlined';
import EmailOutlinedIcon from '@mui/icons-material/EmailOutlined';
import IconButton from '@mui/material/IconButton';
import Stack from '@mui/material/Stack';
import Tooltip from '@mui/material/Tooltip';
import kebabCase from 'lodash-es/kebabCase';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { ForwardedRef, forwardRef } from 'react';

import {
  EmailShareButton,
  FacebookShareButton,
  LinkedinShareButton,
  TwitterShareButton,
  WhatsappShareButton,
} from 'react-share';

export type SocialShareBarProps = {
  entityId?: string;
  title?: string;
  body?: string;
  pathname?: string;
  onShare?: (medium: string) => void;
};

function SocialShareBarInternal(
  {
    entityId,
    title,
    body,
    pathname: inputPathname,
    onShare,
  }: SocialShareBarProps,
  ref: ForwardedRef<HTMLDivElement>
) {
  const { i18n } = useLingui();
  const pathname = usePathname();
  const url =
    (typeof window !== 'undefined' ? window.location.origin : '') +
    (inputPathname || pathname);

  let content = (title ? `${title}\n` : '') + (body ? `${body}\n\n` : '');
  if (!content.trim()) {
    content = '';
  }
  const emailBody = encodeURIComponent(content + url);

  const handleClick = (medium: string) => {
    onShare?.(medium);
    analytics.track('Click', {
      element_id: `${kebabCase(medium)}-share-button`,
      type: 'BUTTON',
    });

    if (medium === 'Copy Link') {
      void navigator.clipboard.writeText(url);
      snackbarStore.set.create('info', i18n.t('social-share.link-copied'));
    }
  };

  return (
    <Stack ref={ref} p={1} direction="row">
      <Tooltip title={i18n.t('social-share.share-on-email')}>
        <IconButton
          component={EmailShareButton}
          resetButtonStyle={false}
          url={url}
          subject={title}
          body={emailBody}
          onClick={() => handleClick('Email')}
        >
          <EmailOutlinedIcon />
        </IconButton>
      </Tooltip>
      <Tooltip title={i18n.t('social-share.copy-link')}>
        <IconButton onClick={() => handleClick('Copy Link')}>
          <ContentCopyOutlinedIcon />
        </IconButton>
      </Tooltip>
      <Tooltip title={i18n.t('social-share.share-on-facebook')}>
        <IconButton
          component={FacebookShareButton}
          resetButtonStyle={false}
          url={url}
          onClick={() => handleClick('Facebook')}
        >
          <Image
            width={24}
            height={24}
            src={facebookLogo}
            alt={i18n.t('social-share.facebook-logo')}
          />
        </IconButton>
      </Tooltip>
      <Tooltip title={i18n.t('social-share.share-on-x')}>
        <IconButton
          component={TwitterShareButton}
          resetButtonStyle={false}
          url={url}
          title={content}
          onClick={() => handleClick('X')}
        >
          <Image
            width={24}
            height={24}
            src={xLogo}
            alt={i18n.t('social-share.x-logo')}
          />
        </IconButton>
      </Tooltip>
      <Tooltip title={i18n.t('social-share.share-on-whatsapp')}>
        <IconButton
          component={WhatsappShareButton}
          resetButtonStyle={false}
          url={url}
          title={content}
          onClick={() => handleClick('Whatsapp')}
        >
          <Image
            width={24}
            height={24}
            src={whatsappLogo}
            alt={i18n.t('social-share.whatsapp-logo')}
          />
        </IconButton>
      </Tooltip>
      <Tooltip title={i18n.t('social-share.share-on-linkedin')}>
        <IconButton
          component={LinkedinShareButton}
          resetButtonStyle={false}
          url={url}
          summary={body}
          title={title}
          onClick={() => handleClick('LinkedIn')}
        >
          <Image
            width={24}
            height={24}
            src={linkedinLogo}
            alt={i18n.t('social-share.linkedin-logo')}
          />
        </IconButton>
      </Tooltip>
    </Stack>
  );
}

export const SocialShareBar = forwardRef(SocialShareBarInternal);
