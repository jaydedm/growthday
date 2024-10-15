import { getCurrentUserServer } from '@/actions/get-current-user-server';
import { auth } from '@/auth';
import dayjs from 'dayjs';
import { Session } from 'next-auth';

export async function updateDayjsServer(
  locale: string,
  externalSession?: Session | null
) {
  const user = await getCurrentUserServer(externalSession);

  dayjs.locale(locale);
  dayjs.tz.setDefault(user?.zoneinfo);
}
