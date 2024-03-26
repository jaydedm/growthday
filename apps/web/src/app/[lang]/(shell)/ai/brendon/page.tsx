'use client';

import Box from '@mui/material/Box';

export default function BrendonAI() {
  return (
    <Box>
      <iframe
        title="Brendon AI"
        src="https://www.delphi.ai/web_embed/748d68ab-2f87-45fe-af40-d1dbeb5bf269"
        allow="microphone"
        style={{
          width: '100%',
          height: 'calc(100vh - 60px)',
          border: 'none'
        }}
      />
    </Box>
  );
}
