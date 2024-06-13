import { getIsSignedInServer } from '@/actions/get-is-signed-in-server';
import { redirect } from 'next/navigation';
import { SignInForm } from './components/sign-in-form';

export default async function SignIn() {
  const isSignedIn = getIsSignedInServer();
  if (isSignedIn) {
    return redirect('/');
  }
  return <SignInForm />;
}
