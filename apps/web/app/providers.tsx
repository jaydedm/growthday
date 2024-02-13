'use client';
import { Authenticator } from '@aws-amplify/ui-react';
import React from 'react';

export function Providers({ children }: { children: React.ReactNode }) {
  return <Authenticator.Provider>{children}</Authenticator.Provider>;
}