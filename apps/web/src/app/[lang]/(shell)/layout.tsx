import { ReactNode } from 'react';
import { TopNav } from './components/top-nav';

export default async function ShellLayout({ children }: { children: ReactNode}) {
  return (
    <>
      <TopNav />
      {children}
    </>
  );
}
