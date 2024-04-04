'use server';

import { cookies } from 'next/headers';

export async function getColorModeServer() {
  const cookieValue = cookies().get('mui-color-mode')?.value;
  return (cookieValue || 'light') as 'light' | 'dark';
}
