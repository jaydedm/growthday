import { getIsSignedInServer } from '@/actions/get-is-signed-in-server';
import { redirect } from 'next/navigation';
import { SignUpForm } from './components/sign-up-form';

export default async function SignUp() {
  const isSignedIn = getIsSignedInServer();
  if (isSignedIn) {
    return redirect('/');
  }
  return <SignUpForm />;
}
