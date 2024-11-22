'use client';

import { useGraphqlClient } from '@/libs/amplify/client';
import { useCallback, useEffect, useState } from 'react';
import DelphiEmbed from '../components/delphi_embed';

const DELPHI_URL = 'https://www.delphi.ai';
const EMBED_ID = '748d68ab-2f87-45fe-af40-d1dbeb5bf269';

export default function BrendonAI() {
  const graphqlClient = useGraphqlClient();
  const [token, setToken] = useState<string | null>(null);

  // Fetch the JWT token from the GraphQL client
  const fetchDelphiJWT = useCallback(async () => {
    try {
      const { data } = await graphqlClient.queries.getDelphiJWT({});
      if (data?.token) {
        setToken(data.token);
      } else {
        console.error('No token found in response');
      }
    } catch (error) {
      console.error('Failed to fetch Delphi JWT:', error);
    }
  }, [graphqlClient]);

  // Send the SSO token to the iframe after it's loaded and the token is fetched
  const delphiSSO = useCallback(() => {
    const delphiFrame = document.getElementById(
      'delphi-frame'
    ) as HTMLIFrameElement | null;

    if (delphiFrame?.contentWindow && token) {
      delphiFrame.contentWindow.postMessage(
        {
          type: 'sso_login',
          token
        },
        '*'
      );
    } else {
      console.error('Delphi iframe not found or token is null');
    }
  }, [token]);

  // Fetch the token only once when the component mounts
  useEffect(() => {
    fetchDelphiJWT();
  }, [fetchDelphiJWT]);

  // Trigger SSO when the token becomes available
  useEffect(() => {
    if (token) {
      delphiSSO();
    }
  }, [token, delphiSSO]);

  return <DelphiEmbed embed_id={EMBED_ID} />;
}
