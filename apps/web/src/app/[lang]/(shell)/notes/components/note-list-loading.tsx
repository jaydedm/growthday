'use client';
import Box from '@mui/material/Box';
import Paper from '@mui/material/Paper';
import Skeleton from '@mui/material/Skeleton';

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
        <Box display="flex">

          <Box width="120px" flexShrink={0} sx={{ mr: 1 }}>
            <Skeleton
              variant="rectangular"
              width={'108px'}
              height={'60px'}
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
                variant="rounded"
                width={'100px'}
                height={'22px'}
                sx={{
                  borderRadius: '10px'
                }}
              />

            </Box>

            <Skeleton variant="text" sx={{ mt: 1 }} width={'200px'} />

          </Box>
        </Box>
        <Box sx={{ mt: 2 }}>
          <Skeleton variant="text" />
          <Skeleton variant="text" />
        </Box>

      </Paper>
      <Paper
        sx={{
          p: 2,
          height: '190px',
          borderTopLeftRadius: '0',
          borderTopRightRadius: '0',
        }}
      >
        <Box display="flex">

          <Box width="120px" flexShrink={0} sx={{ mr: 1 }}>
            <Skeleton
              variant="rectangular"
              width={'108px'}
              height={'60px'}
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
                variant="rounded"
                width={'100px'}
                height={'22px'}
                sx={{
                  borderRadius: '10px'
                }}
              />

            </Box>

            <Skeleton variant="text" sx={{ mt: 1 }} width={'200px'} />

          </Box>
        </Box>
        <Box sx={{ mt: 2 }}>
          <Skeleton variant="text" />
          <Skeleton variant="text" />
        </Box>
      </Paper>
    </>
  )
}
