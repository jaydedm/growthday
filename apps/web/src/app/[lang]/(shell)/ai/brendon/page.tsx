'use client';

import { useGraphqlClient } from '@/libs/amplify/client';
import Box from '@mui/material/Box';
import { useCallback, useEffect, useState } from 'react';

const DELPHI_URL = 'https://www.delphi.ai';

export default function BrendonAI() {
  const graphqlClient = useGraphqlClient();
  const [token, setToken] = useState<string | null>(null);

  const fetchDelphiJWT = useCallback(async () => {
    try {
      const { data } = await graphqlClient.queries.getDelphiJWT({});
      setToken(data?.token || null);
    } catch (error) {
      console.error('Failed to fetch Delphi JWT:', error);
    }
  }, [graphqlClient]);

  useEffect(() => {
    fetchDelphiJWT();
  }, [fetchDelphiJWT]);

  const handleIframeLoad = useCallback(() => {
    const delphiFrame = document.getElementById(
      'delphi-frame'
    ) as HTMLIFrameElement | null;

    if (delphiFrame?.contentWindow && token) {
      delphiFrame.contentWindow.postMessage(
        {
          type: 'sso_login',
          token
        },
        DELPHI_URL
      );
    } else {
      console.error('Delphi iframe not found or token is null');
    }
  }, [token]);

  return (
    <Box>
      <iframe
        id="delphi-frame"
        title="Brendon AI"
        src={`${DELPHI_URL}/web_embed/748d68ab-2f87-45fe-af40-d1dbeb5bf269`}
        allow="microphone"
        style={{
          width: '100%',
          height: 'calc(100vh - 60px)',
          border: 'none'
        }}
        onLoad={handleIframeLoad}
      />
    </Box>
  );
}
