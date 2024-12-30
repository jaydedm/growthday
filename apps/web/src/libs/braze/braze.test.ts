import { useAuthStore } from '@/stores/auth-store-provider';
import { renderHook } from '@testing-library/react';
import { useBrazeSdk } from './use-braze-sdk';
import { InitializeBraze } from './index';
import { useCurrentLocale } from '@/i18n';

jest.mock('next-auth/react');
jest.mock('./use-braze-sdk');
jest.mock('@/i18n');
jest.mock('@/stores/app-store');
jest.mock('@/stores/app-store-provider');
jest.mock('@/stores/auth-store');
jest.mock('@/stores/auth-store-provider');

describe('InitializeBraze', () => {
  const mockChangeUser = jest.fn();
  const mockOpenSession = jest.fn();
  const mockIsInitialized = jest.fn().mockReturnValue(false);
  const mockSetLanguage = jest.fn();

  const mockBraze = {
    changeUser: mockChangeUser,
    openSession: mockOpenSession,
    isInitialized: mockIsInitialized,
    getUser: jest.fn().mockReturnValue({
      setLanguage: mockSetLanguage
    })
  };

  const mockAuthStore = {
    get: {
      session: jest.fn().mockReturnValue(null)
    },
    useTracked: {
      session: jest
        .fn()
        .mockReturnValue({ user: { 'custom:uuid': 'test-uuid' } }),
      user: jest.fn().mockReturnValue({ 'custom:uuid': 'test-uuid' })
    }
  };

  beforeEach(() => {
    jest.clearAllMocks();
    (useBrazeSdk as jest.Mock).mockReturnValue({ data: mockBraze });
    (useCurrentLocale as jest.Mock).mockReturnValue('en');
    (useAuthStore as jest.Mock).mockReturnValue(mockAuthStore);
  });

  it('should change user when Braze SDK and session are available', () => {
    mockIsInitialized.mockReturnValue(true);

    renderHook(() => InitializeBraze());

    expect(mockChangeUser).toHaveBeenCalledWith('test-uuid');
  });

  it('should open session if Braze is not initialized', () => {
    mockIsInitialized.mockReturnValue(false);

    renderHook(() => InitializeBraze());

    expect(mockOpenSession).toHaveBeenCalled();
  });

  it('should not call changeUser if user ID is not present in session', () => {
    (useAuthStore as jest.Mock).mockReturnValue({
      useTracked: {
        session: jest.fn().mockReturnValue(null),
        user: jest.fn().mockReturnValue(null)
      }
    });
    mockIsInitialized.mockReturnValue(true);

    renderHook(() => InitializeBraze());

    expect(mockChangeUser).not.toHaveBeenCalled();
  });

  it('should not call openSession if Braze is already initialized', () => {
    mockIsInitialized.mockReturnValue(true);

    renderHook(() => InitializeBraze());

    expect(mockOpenSession).not.toHaveBeenCalled();
  });

  it('should do nothing if Braze SDK is not available', () => {
    (useBrazeSdk as jest.Mock).mockReturnValue({ data: null });

    renderHook(() => InitializeBraze());

    expect(mockChangeUser).not.toHaveBeenCalled();
    expect(mockOpenSession).not.toHaveBeenCalled();
  });

  it('should set the language on the Braze user if SDK is initialized and locale is available', () => {
    mockIsInitialized.mockReturnValue(true);
    (useCurrentLocale as jest.Mock).mockReturnValue('en');

    renderHook(() => InitializeBraze());

    expect(mockSetLanguage).toHaveBeenCalledWith('en');
  });

  it('should not set the language if Braze SDK is not initialized', () => {
    mockIsInitialized.mockReturnValue(false);
    (useCurrentLocale as jest.Mock).mockReturnValue('en');

    renderHook(() => InitializeBraze());

    expect(mockSetLanguage).not.toHaveBeenCalled();
  });

  it('should not set the language if currentLocale is not available', () => {
    mockIsInitialized.mockReturnValue(true);
    (useCurrentLocale as jest.Mock).mockReturnValue(null);

    renderHook(() => InitializeBraze());

    expect(mockSetLanguage).not.toHaveBeenCalled();
  });
});
