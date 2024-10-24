import { useLingui } from '@lingui/react';
import { UserProfileProps } from '../types';
import profileCoverImage from '@/assets/images/profile-cover-empty-state.webp';
import Image from 'next/image';

export function UserProfileCover({ profile, isOwner }: UserProfileProps) {
  const { i18n } = useLingui();
  const src = profile.cover?.url || profileCoverImage;

  return (
    <Image
      src={src}
      alt={i18n.t({
        id: 'user-profile.cover-image.alt',
        message: 'Cover Image'
      })}
      // LCP
      priority
      fill
      style={{ objectFit: 'cover' }}
    />
  );
}
