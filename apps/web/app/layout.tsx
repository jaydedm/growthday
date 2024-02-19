import './global.css';
import { ReactNode } from 'react';
import ConfigureAmplifyClientSide from '../components/ConfigureAmplify';
import { Providers } from './providers';
import '@aws-amplify/ui-react/styles.css';
import TopNav from "components/TopNav";

export const metadata = {
  title: 'GrowthDay Personal Development',
  description: 'Introducing GrowthDay, the world\'s first all-in-one personal development app for achieving your full potential! All your habit tracking, journaling, goal planning, courses, and life coaching in one place. Because self-improvement should be a way of life!',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <ConfigureAmplifyClientSide />
      <body>
        <Providers>
          <TopNav />
          {children}
        </Providers>
      </body>
    </html>
  );
}
