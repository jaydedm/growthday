import { getCurrentUserServer } from '@/actions/get-current-user-server';
import dayjs from 'dayjs';

export async function updateDayjsServer(locale: string) {
  const user = await getCurrentUserServer();

  dayjs.locale(locale);
  dayjs.tz.setDefault(user?.zoneinfo);
}
