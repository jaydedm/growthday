import { useEffect, useState } from 'react';
import { RudderAnalytics } from '@rudderstack/analytics-js';
import { getEnv } from '@/actions/get-env';

export function useRudderStackAnalytics(): RudderAnalytics | undefined {
  const [analytics, setAnalytics] = useState<RudderAnalytics>();

  useEffect(() => {
    if (!analytics) {
      const initialize = async () => {
        const { RudderAnalytics } = await import('@rudderstack/analytics-js');
        const env = await getEnv();
        const analyticsInstance = new RudderAnalytics();

        analyticsInstance.load(
          env.rudderStack.writeKey,
          env.rudderStack.dataPlaneURL
        );

        analyticsInstance.ready(() => {
          console.log('rudderstack analytics initialized');
        });

        setAnalytics(analyticsInstance);
      };

      initialize().catch((e) => console.log(e));
    }
  }, [analytics]);

  return analytics;
}
