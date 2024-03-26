'use client';

import Box from '@mui/material/Box';

export default function CommunityPage() {
  return (
    <Box>
      <iframe
        title="Community"
        src="https://community.growthday.com?iframe=true"
        style={{
          width: '100%',
          height: 'calc(100vh - 60px)',
          border: 'none'
        }}
      />
    </Box>
  );
}
