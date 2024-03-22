import { ReactNode } from 'react';

export type LayoutProps = {
  params: {
    lang: string;
  };
  children: ReactNode;
};
