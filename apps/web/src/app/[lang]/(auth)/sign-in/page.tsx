import { fetchAuthSessionServer } from '@/actions/fetch-auth-session-server';
import { redirect } from 'next/navigation';
import { SignInForm } from './components/sign-in-form';

export default async function SignIn() {
  const authSession = await fetchAuthSessionServer();
  if (authSession.tokens) {
    return redirect('/');
  }
  return <SignInForm />;
}
