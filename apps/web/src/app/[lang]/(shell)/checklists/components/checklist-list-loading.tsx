import Skeleton from '@mui/material/Skeleton';
import Stack from '@mui/material/Stack';

export function ChecklistListLoading() {

  const rows = Array.from({ length: 3 }, (_, i) => (
    <Stack key={`checklist-skeleton-${i}`} direction="row" spacing={'22px'} sx={{ px: '12px', py: '10px' }}>
      <Skeleton
        variant='rectangular'
        width={'18px'}
        height={'18px'}
        sx={{ borderRadius: '2px' }}
      />

      <Skeleton
        variant='rectangular'
        height={'18px'}
        sx={{ width: '100%', borderRadius: '2px' }}
      />
    </Stack>
  ));

  return (
    <Stack direction="column" >
      {rows}
    </Stack>
  )
}