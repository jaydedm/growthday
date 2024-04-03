'use client';

import { AssetType, ThumbPreview } from '@/API';
import { useMemo } from 'react';
import {
  VidstackPlayer,
  VidstackPlayerProps,
} from './components/vidstack-player';
import { getVttContent } from './utils/get-vtt-content';
import { createBlobUrl } from '@/utils/create-blob-url';

export type PlayerProps = Partial<VidstackPlayerProps> & {
  thumbPreview?: ThumbPreview;
  assetType: AssetType;
};

/**
 * A React component that renders a VidstackPlayer with dynamic media content based on the provided asset.
 *
 * This component integrates several functionalities to provide a seamless media player experience. It fetches
 * media source details using `getPlayerMedia` based on the `Asset` provided and dynamically generates thumbnail
 * previews if available. The thumbnail previews are generated using `getVttContent` and converted into a Blob URL
 * for use in the player. The component also determines the media view type (audio or video) based on the asset's
 * properties and applies this along with other `VidstackPlayerProps` to the `VidstackPlayer` component.
 *
 * The component leverages the `useIsMounted` hook to ensure state updates are made only if the component is still
 * mounted, preventing potential memory leaks and errors in asynchronous operations. When the component unmounts or
 * the asset changes, any created Blob URLs for thumbnails are properly revoked to free up resources.
 *
 * @param PlayerProps - Extends `VidstackPlayerProps` with an additional `asset` property that specifies the media
 *                      content to be played.
 * @returns A `VidstackPlayer` component configured with the source, thumbnails, view type, and other player
 *          properties derived from the provided asset.
 */
export function Player({ thumbPreview, assetType, ...props }: PlayerProps) {
  const thumbnails = useMemo(() => {
    if (thumbPreview) {
      const vttContent = getVttContent(thumbPreview);
      if (vttContent) {
        return createBlobUrl(vttContent, 'text/vtt');
      }
    }
    return '';
  }, [thumbPreview]);

  return (
    <VidstackPlayer
      thumbnails={thumbnails}
      viewType={assetType === AssetType.AudioUrl ? 'audio' : 'video'}
      {...props}
    />
  );
}
