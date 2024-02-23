'use client';
import config from '../amplifyconfiguration.json';
import { Amplify } from 'aws-amplify';
import { ReactNode } from 'react';

Amplify.configure(config, { ssr: true });

export function Providers({ children }: { children: ReactNode }) {
  return <>{children}</>;
}