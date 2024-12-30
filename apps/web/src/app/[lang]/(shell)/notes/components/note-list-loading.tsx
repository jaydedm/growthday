'use client';

import Box from '@mui/material/Box';
import Paper from '@mui/material/Paper';
import Skeleton from '@mui/material/Skeleton';

export function CardSkeleton() {
  return (
    <>
      <Box display="flex">
        <Box width="120px" flexShrink={0} sx={{ mr: 1 }}>
          <Skeleton
            variant="rectangular"
            width={'108px'}
            height={'60px'}
            sx={{ borderRadius: '8px' }}
          />
        </Box>

        <Box flexGrow={1} overflow="hidden">
          <Box
            display="flex"
            flexGrow={1}
            overflow="hidden"
            sx={{ justifyContent: 'space-between' }}
          >
            <Skeleton
              variant="rectangular"
              width={'90px'}
              height={'30px'}
              sx={{
                borderRadius: '12px'
              }}
            />
          </Box>

          <Skeleton variant="text" sx={{ mt: '4px', lineHeight: '32px' }} width={'200px'} />
        </Box>
      </Box>
      {/* Body */}
      <Box sx={{ mt: 2 }}>
        <Skeleton variant="text" />
        <Skeleton variant="text" />
      </Box>
    </>
  )
}

export function NoteListLoading() {
  return (
    <>
      <Paper
        sx={{
          mt: 2,
          p: 2,
          height: '191px',
          borderBottomLeftRadius: '0',
          borderBottomRightRadius: '0',
          borderBottom: '1px solid',
          borderBottomColor: 'divider'
        }}
      >
        <CardSkeleton />
      </Paper>
      <Paper
        sx={{
          p: 2,
          height: '190px',
          borderTopLeftRadius: '0',
          borderTopRightRadius: '0'
        }}
      >
        <CardSkeleton />
      </Paper>
    </>
  );
}
