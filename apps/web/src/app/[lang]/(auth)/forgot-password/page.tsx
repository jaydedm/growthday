import { getIsSignedInServer } from '@/actions/get-is-signed-in-server';
import { redirect } from 'next/navigation';
import { ForgotPasswordPage } from './components/forgot-password-page';

export default async function ForgotPassword() {
  const isSignedIn = getIsSignedInServer();
  if (isSignedIn) {
    return redirect('/');
  }
  return <ForgotPasswordPage />;
}
