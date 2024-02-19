'use client';

import { SignInInput } from '@aws-amplify/auth';
import { signIn, AuthUser } from '@aws-amplify/auth';
import { withAuthenticator } from '@aws-amplify/ui-react';
import { redirect } from 'next/navigation';
import { useEffect } from 'react';

async function handleSignIn(formData: SignInInput) {
  const { username, password } = formData;
  return signIn({
    username,
    password,
    options: {
      authFlowType: 'USER_PASSWORD_AUTH',
    },
  });
}

function Login({ user }: { user?: AuthUser }) {
  useEffect(() => {
    if (user) {
      redirect('/');
    }
  }, [user]);
  return null;
}

export default withAuthenticator(Login, { services: { handleSignIn } });
