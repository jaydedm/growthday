'use server';

import { ColorMode } from '@/stores/app-store';
import { cookies } from 'next/headers';
import { cache } from 'react';

export const getColorModeServer = cache(async () => {
  const cookieValue = cookies().get('mui-color-mode')?.value;
  return (cookieValue || 'light') as ColorMode;
});
