import { InitializeClarity } from '@/libs/clarity';
import { LayoutProps } from '@/types';

export default async function CampaignLayout({ children }: LayoutProps) {
  return (
    <>
      <InitializeClarity />
      {children}
    </>
  );
}
