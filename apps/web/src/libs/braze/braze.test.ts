import { renderHook } from '@testing-library/react';
import { useSession } from 'next-auth/react';
import { useBrazeSdk } from './use-braze-sdk';
import { InitializeBraze } from './index';
import { useCurrentLocale } from '@/i18n';

jest.mock('next-auth/react');
jest.mock('./use-braze-sdk');
jest.mock('@/i18n');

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

  beforeEach(() => {
    jest.clearAllMocks();
    (useBrazeSdk as jest.Mock).mockReturnValue({ data: mockBraze });
    (useCurrentLocale as jest.Mock).mockReturnValue('en');
  });

  it('should change user when Braze SDK and session are available', () => {
    (useSession as jest.Mock).mockReturnValue({
      data: { user: { 'custom:uuid': 'test-uuid' } }
    });

    mockIsInitialized.mockReturnValue(true);

    renderHook(() => InitializeBraze());

    expect(mockChangeUser).toHaveBeenCalledWith('test-uuid');
  });

  it('should open session if Braze is not initialized', () => {
    (useSession as jest.Mock).mockReturnValue({
      data: { user: { 'custom:uuid': 'test-uuid' } }
    });

    mockIsInitialized.mockReturnValue(false);

    renderHook(() => InitializeBraze());

    expect(mockOpenSession).toHaveBeenCalled();
  });

  it('should not call changeUser if user ID is not present in session', () => {
    (useSession as jest.Mock).mockReturnValue({
      data: { user: {} }
    });

    mockIsInitialized.mockReturnValue(true);

    renderHook(() => InitializeBraze());

    expect(mockChangeUser).not.toHaveBeenCalled();
  });

  it('should not call openSession if Braze is already initialized', () => {
    (useSession as jest.Mock).mockReturnValue({
      data: { user: { 'custom:uuid': 'test-uuid' } }
    });

    mockIsInitialized.mockReturnValue(true);

    renderHook(() => InitializeBraze());

    expect(mockOpenSession).not.toHaveBeenCalled();
  });

  it('should do nothing if Braze SDK is not available', () => {
    (useBrazeSdk as jest.Mock).mockReturnValue({ data: null });
    (useSession as jest.Mock).mockReturnValue({
      data: { user: { 'custom:uuid': 'test-uuid' } }
    });

    renderHook(() => InitializeBraze());

    expect(mockChangeUser).not.toHaveBeenCalled();
    expect(mockOpenSession).not.toHaveBeenCalled();
  });

  it('should set the language on the Braze user if SDK is initialized and locale is available', () => {
    (useSession as jest.Mock).mockReturnValue({
      data: { user: { 'custom:uuid': 'test-uuid' } }
    });

    mockIsInitialized.mockReturnValue(true);
    (useCurrentLocale as jest.Mock).mockReturnValue('en');

    renderHook(() => InitializeBraze());

    expect(mockSetLanguage).toHaveBeenCalledWith('en');
  });

  it('should not set the language if Braze SDK is not initialized', () => {
    (useSession as jest.Mock).mockReturnValue({
      data: { user: { 'custom:uuid': 'test-uuid' } }
    });

    mockIsInitialized.mockReturnValue(false);
    (useCurrentLocale as jest.Mock).mockReturnValue('en');

    renderHook(() => InitializeBraze());

    expect(mockSetLanguage).not.toHaveBeenCalled();
  });

  it('should not set the language if currentLocale is not available', () => {
    (useSession as jest.Mock).mockReturnValue({
      data: { user: { 'custom:uuid': 'test-uuid' } }
    });

    mockIsInitialized.mockReturnValue(true);
    (useCurrentLocale as jest.Mock).mockReturnValue(null);

    renderHook(() => InitializeBraze());

    expect(mockSetLanguage).not.toHaveBeenCalled();
  });
});
