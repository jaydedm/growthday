'use client';

const {
  DATADOG_APPLICATION_ID = '7b17d9e0-d68e-4ab4-a3e1-e6ca9eb4f150',
  DATADOG_CLIENT_TOKEN = 'pub76590ba9bab710002dcaf9131dc7902d',
  APP_ENV = 'development',
  NODE_ENV,
} = process.env;

export async function initializeDataDog() {
  if (NODE_ENV === 'production') {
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
      defaultPrivacyLevel: 'mask-user-input',
    });
  }
}

export function InitializeDataDog() {
  void initializeDataDog();

  // Render nothing - this component is only included so that the init code
  // above will run client-side
  return null;
}
