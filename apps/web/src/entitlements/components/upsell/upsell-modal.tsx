import { AspectRatio } from '@/components/aspect-ratio';
import { UpsellOfferingContent } from './upsell-offering-content';
import Box from '@mui/material/Box';
import Dialog, { DialogProps } from '@mui/material/Dialog';
import DialogContent from '@mui/material/DialogContent';
import Skeleton from '@mui/material/Skeleton';
import Typography from '@mui/material/Typography';
import { Suspense } from 'react';

export type UpsellModalProps = DialogProps & {
  offeringId: string;
};

function UpsellOfferingContentSkeleton() {
  return (
    <DialogContent>
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          gap: { xs: 1.5, sm: 2, md: 3 },
          maxWidth: 560,
          marginX: 'auto',
          width: '100%'
        }}
      >
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            gap: { xs: 1.5, sm: 2 },
            borderColor: 'divider',
            borderWidth: 1,
            borderStyle: 'solid',
            borderRadius: 2,
            p: { xs: 1.5, sm: 2, md: 3 }
          }}
        >
          <AspectRatio
            sx={{ maxWidth: 480, margin: 'auto', width: '100%' }}
            ratio={[16, 9]}
          >
            <Skeleton
              sx={{ width: '100%', height: '100%' }}
              variant="rounded"
            />
          </AspectRatio>
          <Box>
            <Typography variant="body2" textAlign="center">
              <Skeleton
                sx={{ display: 'inline-block', maxWidth: '100%' }}
                variant="rounded"
                width={220}
              />
            </Typography>
            <Typography textAlign="center">
              <Skeleton
                sx={{ display: 'inline-block', maxWidth: '100%' }}
                variant="rounded"
                width={80}
              />
            </Typography>
            <Typography textAlign="center">
              <Skeleton
                sx={{ display: 'inline-block', maxWidth: '100%' }}
                variant="rounded"
                width={400}
              />
            </Typography>
          </Box>
        </Box>
        <Skeleton variant="rounded" width="100%" height={300} />
        <Skeleton
          variant="circular"
          width="100%"
          height={42}
          sx={{ borderRadius: '4rem' }}
        />
      </Box>
    </DialogContent>
  );
}

export function UpsellModal({ offeringId, ...dialogProps }: UpsellModalProps) {
  return (
    <Dialog scroll="body" fullWidth maxWidth="sm" {...dialogProps}>
      <Suspense fallback={<UpsellOfferingContentSkeleton />}>
        <UpsellOfferingContent offeringId={offeringId} />
      </Suspense>
    </Dialog>
  );
}
