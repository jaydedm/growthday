import { Skeleton, Stack } from '@mui/material';

export function HostInformationSkeleton() {
  return (
    <Stack direction={'row'} alignItems={'center'} spacing={1}>
      <Skeleton variant="circular" height={40} width={40} />
      <Skeleton height={40} width={230} />
    </Stack>
  );
}
