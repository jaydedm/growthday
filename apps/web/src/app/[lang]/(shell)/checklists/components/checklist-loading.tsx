import { Box, Skeleton, Stack } from '@mui/material';

export function ChecklistLoading() {
  return (
    <Box sx={{ pb: 1 }}>
      <Stack direction="column" spacing={0}>
        <ChecklistItemLoading />
        <ChecklistItemLoading />
        <ChecklistItemLoading />
      </Stack>
      <Skeleton
        variant="rounded"
        width="90px"
        height="20px"
        sx={{ ml: '8px', mt: 2 }}
      />
    </Box>
  );
}

export function ChecklistItemLoading() {
  return (
    <Stack direction="row" spacing={'10px'}>
      <Box px={'12px'} py={'12px'}>
        <Skeleton variant="rounded" height={18} width={18} />
      </Box>
      <Skeleton variant="text" width="240px" />
    </Stack>
  );
}
