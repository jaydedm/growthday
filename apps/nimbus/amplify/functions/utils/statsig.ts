import { getParameter } from '@aws-lambda-powertools/parameters/ssm';
import Statsig from 'statsig-node-lite';

const parameterStoreKey = '/amplify/nimbus/function/prod/statsig-sdk-key';
let statsigSdkKey: string | undefined;

let initialized = false;
const env = process.env.ENVIRONMENT || 'dev';

function getTier() {
  if (env.toLowerCase().includes('prod')) {
    return 'production';
  }

  return 'dev';
}

async function initializeStatsig() {
  if (!initialized) {
    const initStart = Date.now();
    if (!statsigSdkKey) {
      console.debug('Fetching Statsig SDK key', { parameterStoreKey });
      statsigSdkKey = await getParameter(parameterStoreKey);
      if (!statsigSdkKey) {
        console.error('Statsig SDK key not found');
        throw new Error('STATSIG_SDK_KEY_NOT_FOUND');
      }
    }
    await Statsig.initialize(statsigSdkKey, {
      environment: { tier: getTier() }
    });
    const initEnd = Date.now();
    console.debug(
      `Time taken to initialize: ${(initEnd - initStart) / 1000} seconds`
    );
    initialized = true;
  }
}

export async function checkGate(
  ...parameters: Parameters<typeof Statsig.checkGateSync>
) {
  const functionStart = Date.now();
  await initializeStatsig();

  const gateValue = Statsig.checkGateSync(...parameters);

  const functionEnd = Date.now();

  console.debug(
    `Time taken to check feature gate: ${
      (functionEnd - functionStart) / 1000
    } seconds`
  );

  return gateValue;
}

export async function getDynamicConfig(
  ...parameters: Parameters<typeof Statsig.getConfigSync>
) {
  const functionStart = Date.now();

  await initializeStatsig();

  const dynamicConfig = Statsig.getConfigSync(...parameters);

  const functionEnd = Date.now();

  console.debug(
    `Time taken to check feature gate: ${
      (functionEnd - functionStart) / 1000
    } seconds`
  );

  return dynamicConfig;
}
