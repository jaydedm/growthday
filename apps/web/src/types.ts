import { ReactNode } from 'react';

export type LayoutProps<T extends {} = {}> = {
  params: T & {
    lang: string;
  };
  children: ReactNode;
};

export type PageProps<T extends {} = {}> = {
  params: T & {
    lang: string;
  };
};
