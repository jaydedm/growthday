import { fetchAuthSessionServer } from '@/actions/fetch-auth-session-server';
import { ForgotPasswordPage } from './components/forgot-password-page';
import { redirect } from 'next/navigation';

export default async function ForgotPassword() {
  const authSession = await fetchAuthSessionServer();
  if (authSession.tokens) {
    return redirect('/');
  }
  return <ForgotPasswordPage />;
}
