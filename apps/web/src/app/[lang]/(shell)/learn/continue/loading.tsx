import { GridSkeleton } from '@/app/[lang]/(shell)/learn/components/entities/skeleton-grid';
import { PageLayout } from '@/components/layouts/page-layout';
import Skeleton from '@mui/material/Skeleton';

export default function LoadingPage() {
  return (
    <PageLayout
      PageTitleProps={{
        title: <Skeleton sx={{ width: 160 }} />
      }}
      PageBreadcrumbsProps={{
        breadcrumbs: [
          {
            label: <Skeleton sx={{ width: 60 }} />,
            href: '/learn'
          }
        ]
      }}
    >
      <GridSkeleton skeletonAspectRatio={[16, 9]} />
    </PageLayout>
  );
}
