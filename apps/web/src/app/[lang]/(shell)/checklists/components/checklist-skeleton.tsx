import React from 'react';
import { Box, Skeleton } from '@mui/material';

export default function ChecklistSkeleton() {
  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column'
      }}
    >
      <Box sx={{ flexGrow: 1, gap: 1 }}>
        <Box sx={{ display: 'flex', gap: 1, mb: 0.5 }}>
          <Skeleton variant="text" width={15} height={30} />
          <Skeleton variant="text" width="30%" height={30} />
        </Box>
        <Box sx={{ display: 'flex', gap: 1, mb: 0.5 }}>
          <Skeleton variant="text" width={15} height={30} />
          <Skeleton variant="text" width="20%" height={30} />
        </Box>
        <Box sx={{ display: 'flex', gap: 1, mb: 0.5 }}>
          <Skeleton variant="text" width={15} height={30} />
          <Skeleton variant="text" width="50%" height={30} />
        </Box>
      </Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 1 }}>
        <Skeleton variant="text" width="5rem" height={30} />
        <Skeleton variant="text" width="5rem" height={30} />
      </Box>
    </Box>
  );
}
