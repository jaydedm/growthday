import { initializeRudderStack } from './index';

jest.mock('@rudderstack/analytics-js', () => ({
  RudderAnalytics: jest.fn().mockImplementation(() => ({
    load: jest.fn(),
    page: jest.fn(),
    ready: jest.fn((cb) => cb())
  }))
}));

describe('initializeRudderStack', () => {
  beforeEach(() => {
    jest.spyOn(console, 'log').mockImplementation(() => {});
    // @ts-ignore
    delete window.analytics;
  });

  it('should initialize RudderStack analytics with provided keys', async () => {
    await initializeRudderStack();
    expect(window.analytics).toBeDefined();
    expect(window.analytics.load).toHaveBeenCalledWith(
      process.env.NEXT_PUBLIC_RUDDERSTACK_WRITE_KEY,
      process.env.NEXT_PUBLIC_RUDDERSTACK_DATA_PLANE_URL,
      {
        storage: {
          migrate: true,
          encryption: {
            version: 'v3'
          }
        }
      }
    );
    expect(window.analytics.ready).toHaveBeenCalled();
    expect(console.log).toHaveBeenCalledWith(
      'rudderstack analytics initialized'
    );
  });

  afterEach(() => {
    jest.clearAllMocks();
  });
});
