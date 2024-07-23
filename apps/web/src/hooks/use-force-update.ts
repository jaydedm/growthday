import { useState } from 'react';
import useStableCallback from '@/hooks/use-stable-callback';

/**
 * Utility to force re-render
 * To be used after imperative updates
 */
export function useForceUpdate() {
  const [, setState] = useState({});

  return useStableCallback(() => setState({}));
}
