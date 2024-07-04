'use client';

import { redirect, RedirectType } from 'next/navigation';
export default function SettingsPage() {
  // Todo: Make the route authenticated
  redirect('/settings/membership-and-billing', RedirectType.replace);
  return null;
}
