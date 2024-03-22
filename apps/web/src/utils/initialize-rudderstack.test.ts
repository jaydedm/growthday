import { initializeRudderStack } from './initialize-rudderstack';

jest.mock('@rudderstack/analytics-js', () => ({
  RudderAnalytics: jest.fn().mockImplementation(() => ({
    load: jest.fn(),
    ready: jest.fn((cb) => cb()),
  })),
}));

describe('initializeRudderStack', () => {
  beforeEach(() => {
    jest.spyOn(console, 'log').mockImplementation(() => {});
    // @ts-ignore
    delete window.analytics;
  });

  it('should initialize RudderStack analytics with provided keys', async () => {
    const writeKey = 'random-rudderstack-key';
    const dataPlaneURL = 'https://example.com';

    await initializeRudderStack({ writeKey, dataPlaneURL });

    expect(window.analytics).toBeDefined();
    expect(window.analytics.load).toHaveBeenCalledWith(writeKey, dataPlaneURL);
    expect(window.analytics.ready).toHaveBeenCalled();
    expect(console.log).toHaveBeenCalledWith(
      'rudderstack analytics initialized'
    );
  });

  it('should not initialize analytics without writeKey and dataPlaneURL', async () => {
    await initializeRudderStack();

    expect(window.analytics).toBeDefined();
    expect(window.analytics.load).not.toHaveBeenCalled();
  });

  afterEach(() => {
    jest.clearAllMocks();
  });
});
