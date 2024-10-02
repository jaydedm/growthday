import Box from '@mui/material/Box';
import Skeleton from '@mui/material/Skeleton';
import Paper from '@mui/material/Paper';
import EntityCommentSkeleton from '@/app/[lang]/(shell)/learn/components/comments/entity-comment-skeleton';
import { Divider } from '@mui/material';
import { DashboardCardItem } from '@/api/dashboard/types';
import { DashboardCardItemType } from '@/__generated__/API';

export type DashboardEntityLoaderProps = {
  card: DashboardCardItem;
};
export function DashboardLoading({ card }: DashboardEntityLoaderProps) {

  const showMore = [DashboardCardItemType.ENTITY, DashboardCardItemType.CHECKLIST, DashboardCardItemType.LIFESCORE].includes(card.type as any);
  const showTitle = [DashboardCardItemType.CHECKLIST, DashboardCardItemType.LIFESCORE, DashboardCardItemType.JOURNAL].includes(card.type as any);
  return (
    <Paper sx={{ padding: 1 }}>

      {showTitle && (<>
        <Skeleton
          sx={{ height: '1.5rem', width: '60%' }}
          animation="wave"
        />
      </>)}

      <Skeleton
        sx={{ height: '200px', width: '100%' }}
        animation="wave"
        variant="rounded"
      />

      {card.type == DashboardCardItemType.ENTITY && (
        <>

          <Box sx={{ display: 'flex', gap: 1.5, padding: 1 }}>
            <Skeleton
              sx={{ height: '2rem', width: '77%' }}
              animation="wave"
              variant="rounded"
            />
            <Skeleton
              sx={{ height: '2rem', width: '77%' }}
              animation="wave"
              variant="rounded"
            />
            <Skeleton
              sx={{ height: '2rem', width: '77%' }}
              animation="wave"
              variant="rounded"
            />
          </Box>
          <Divider />
        </>
      )}

      {showMore && (<>
        <EntityCommentSkeleton />
        <Box sx={{ display: 'flex', justifyContent: 'center', paddingY: 1 }}>
          <Skeleton
            sx={{ height: '1rem', width: '12rem' }}
            animation="wave"
            variant="rounded"
          />
        </Box>
        <Box sx={{ display: 'flex', justifyContent: 'center', }}>
          <Skeleton variant="circular" width={40} height={40} sx={{ mr: 1.5 }} />
          <Skeleton
            sx={{ height: '6rem', width: '100%', opacity: 0.5 }}
            animation="wave"
            variant="rounded"
          />
        </Box>
      </>)}
    </Paper >
  );
}
