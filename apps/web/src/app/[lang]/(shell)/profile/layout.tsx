import { LayoutProps } from '@/types';
import { PageLayout } from '@/components/layouts/page-layout';

/**
 * Layout of profile page
 * @param children - content of the page
 */
export default function ProfileLayout({ children }: LayoutProps) {
  return <PageLayout maxWidth={'md'}>{children}</PageLayout>;
}
