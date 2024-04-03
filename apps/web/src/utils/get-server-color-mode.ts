import 'server-only';
import { cookies } from 'next/headers';

export function getServerColorMode() {
  return (cookies().get('mui-color-mode')?.value || 'light') as
    | 'light'
    | 'dark';
}
