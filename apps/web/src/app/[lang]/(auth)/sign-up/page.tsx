import { fetchAuthSessionServer } from '@/actions/fetch-auth-session-server';
import { redirect } from 'next/navigation';
import { SignUpForm } from './components/sign-up-form';

export default async function SignUp() {
  const authSession = await fetchAuthSessionServer();
  if (authSession.tokens) {
    return redirect('/');
  }
  return <SignUpForm />;
}
