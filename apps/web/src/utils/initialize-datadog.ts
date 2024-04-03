'use client';

import { datadogRum } from '@datadog/browser-rum';

if (process.env.NODE_ENV === 'production') {
  datadogRum.init({
    applicationId: '7b17d9e0-d68e-4ab4-a3e1-e6ca9eb4f150',
    clientToken: 'pub76590ba9bab710002dcaf9131dc7902d',
    site: 'datadoghq.com',
    service: 'elrond-web',
    env: process.env.NODE_ENV,
    sessionSampleRate: 100,
    sessionReplaySampleRate: 20,
    trackUserInteractions: true,
    trackResources: true,
    trackLongTasks: true,
    defaultPrivacyLevel: 'mask-user-input',
  });
}

export default function InitializeDataDog() {
  // Render nothing - this component is only included so that the init code
  // above will run client-side
  return null;
}
