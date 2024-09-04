'use client';

// Note that environment variables cannot be destructured for client-side usage
// due to the way Next.js handles environment variable exposure. Client-side
// environment variables must be explicitly accessed through `process.env`
// with the appropriate `NEXT_PUBLIC_` prefix.
const DATADOG_APPLICATION_ID =
  process.env.NEXT_PUBLIC_DATADOG_APPLICATION_ID ||
  '7b17d9e0-d68e-4ab4-a3e1-e6ca9eb4f150';

const DATADOG_CLIENT_TOKEN =
  process.env.NEXT_PUBLIC_DATADOG_CLIENT_TOKEN ||
  'pub76590ba9bab710002dcaf9131dc7902d';

const APP_ENV = process.env.NEXT_PUBLIC_APP_ENV || 'dev';
const NODE_ENV = process.env.NODE_ENV;

export async function initializeDataDog() {
  if (
    NODE_ENV === 'production' &&
    DATADOG_APPLICATION_ID &&
    DATADOG_CLIENT_TOKEN
  ) {
    const { datadogRum } = await import('@datadog/browser-rum');
    datadogRum.init({
      applicationId: DATADOG_APPLICATION_ID,
      clientToken: DATADOG_CLIENT_TOKEN,
      site: 'datadoghq.com',
      service: 'elrond-web',
      env: APP_ENV,
      sessionSampleRate: 100,
      sessionReplaySampleRate: 20,
      trackUserInteractions: true,
      trackResources: true,
      trackLongTasks: true,
      defaultPrivacyLevel: 'mask-user-input'
    });
  }
}

export function InitializeDataDog() {
  void initializeDataDog();

  // Render nothing - this component is only included so that the init code
  // above will run client-side
  return null;
}
