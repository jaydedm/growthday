'use client';
import { Authenticator, useAuthenticator } from '@aws-amplify/ui-react';
import '@aws-amplify/ui-react/styles.css';
import { redirect } from 'next/navigation';

export default function Page() {
  return (
    <Authenticator.Provider>
      <SignInComponent />
    </Authenticator.Provider>
  );
}

function SignInComponent() {
  const { authStatus } = useAuthenticator((context) => [context.authStatus]);

  if (authStatus === 'authenticated') {
    console.log('logged in');
    redirect('/');
  } else {
    return <Authenticator />;
  }
}
