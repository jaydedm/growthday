import { redirect, RedirectType } from 'next/navigation';
export default async function SettingsPage() {
  redirect('/settings/membership-and-billing', RedirectType.replace);
}
