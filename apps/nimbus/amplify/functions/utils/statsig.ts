import Statsig from 'statsig-node-lite';

const statsigSecretKey = process.env.STATSIG_SERVER_SECRET_KEY;

let initialized = false;
const env = process.env.ENVIRONMENT || 'prod';

function getTier() {
  if (env.toLowerCase().includes('dev')) {
    return 'dev';
  }

  return 'production';
}

async function initializeStatsig() {
  if (!initialized) {
    const initStart = Date.now();
    if (!statsigSecretKey) {
      console.error('Statsig server secret key not found');
      throw new Error('STATSIG_SERVER_SECRET_KEY not found');
    }
    await Statsig.initialize(statsigSecretKey, {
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
