import '@testing-library/jest-dom';
import 'jest-location-mock';
import 'jest-localstorage-mock';

const mockAnalytics = jest.fn();
mockAnalytics.mockReturnValue({
  track: jest.fn(),
  page: jest.fn(),
  identify: jest.fn()
});
(global as any).analytics = mockAnalytics() as any;
analytics = window.analytics = mockAnalytics() as any;

// Mock intersection observer - used in infinite loading across the app
window.IntersectionObserver = jest.fn(() => ({
  observe: jest.fn(),
  unobserve: jest.fn(),
  disconnect: jest.fn(),
  takeRecords: jest.fn(),
  root: null,
  rootMargin: '0',
  thresholds: [0]
}));
