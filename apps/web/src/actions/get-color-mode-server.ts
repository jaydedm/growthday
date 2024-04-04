'use server';

import { ColorMode } from '@/stores/app-store';
import { cookies } from 'next/headers';

export async function getColorModeServer() {
  const cookieValue = cookies().get('mui-color-mode')?.value;
  return (cookieValue || 'light') as ColorMode;
}
