import type { RudderAnalytics } from '@rudderstack/analytics-js';
import { renderHook, act } from '@testing-library/react';
import { useUpdateUserAttributes } from './update';
import { useSession } from 'next-auth/react';
import { useMutation } from '@tanstack/react-query';
import { updateUserAttributes } from '@aws-amplify/auth';
import {
  setBrazeUserAttributes,
  setBrazeUserAttributesFromSession
} from '@/libs/braze/set-user-attributes';
import { useRouter } from '@/hooks/use-router';

const analytics = { identify: jest.fn() } as unknown as RudderAnalytics;
global.window.analytics = analytics;

jest.mock('@/hooks/use-router', () => ({
  useRouter: jest.fn()
}));

jest.mock('next-auth/react', () => ({
  useSession: jest.fn()
}));

jest.mock('@aws-amplify/auth', () => ({
  updateUserAttributes: jest.fn()
}));

jest.mock('@tanstack/react-query', () => ({
  useMutation: jest.fn()
}));

jest.mock('@/libs/braze/set-user-attributes', () => ({
  setBrazeUserAttributes: jest.fn(),
  setBrazeUserAttributesFromSession: jest.fn()
}));

const defaultSession = {
  user: {
    phone_number: '1234567890'
  }
};

describe('useUpdateUserAttributes', () => {
  const mockUpdateSession = jest.fn();
  const mockReplace = jest.fn();
  const mockRefresh = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
    (useRouter as jest.Mock).mockImplementation(() => ({
      replace: mockReplace,
      refresh: mockRefresh
    }));
    (useSession as jest.Mock).mockReturnValue({
      update: mockUpdateSession,
      data: defaultSession
    });
  });

  it('should call updateUserAttributes mutation function', async () => {
    const mockMutate = jest.fn().mockResolvedValue({});
    (useMutation as jest.Mock).mockImplementation(
      ({ mutationFn, onSuccess }) => {
        return {
          mutateAsync: mutationFn,
          onSuccess
        };
      }
    );

    const { result } = renderHook(() => useUpdateUserAttributes());

    await act(async () => {
      await result.current.mutateAsync({
        userAttributes: {
          phone_number: '0987654321',
          email: 'test@example.com'
        }
      });
    });

    expect(updateUserAttributes).toHaveBeenCalledWith({
      userAttributes: { phone_number: '0987654321', email: 'test@example.com' }
    });
  });

  it('should update Braze attributes and session on success', async () => {
    const mockMutate = jest.fn().mockResolvedValue({});
    (useMutation as jest.Mock).mockImplementation(
      ({ mutationFn, onSuccess }) => {
        return {
          mutateAsync: async (input: any) => {
            await mutationFn(input);
            await onSuccess({}, input);
          }
        };
      }
    );

    const { result } = renderHook(() => useUpdateUserAttributes());

    await act(async () => {
      await result.current.mutateAsync({
        userAttributes: { phone_number: '0987654321', address: '123 Main St' }
      });
    });

    expect(setBrazeUserAttributesFromSession).toHaveBeenCalledWith(
      {
        phone_number: '0987654321',
        address: { formatted: '123 Main St' }
      },
      defaultSession.user
    );
    expect(mockUpdateSession).toHaveBeenCalledWith(
      expect.objectContaining({
        phone_number: '0987654321',
        address: { formatted: '123 Main St' }
      })
    );
  });

  it('should not call setBrazeUserAttributes if phone number is unchanged', async () => {
    const mockMutate = jest.fn().mockResolvedValue({});
    (useMutation as jest.Mock).mockImplementation(
      ({ mutationFn, onSuccess }) => {
        return {
          mutateAsync: async (input: any) => {
            await mutationFn(input);
            await onSuccess({}, input);
          }
        };
      }
    );

    const { result } = renderHook(() => useUpdateUserAttributes());

    await act(async () => {
      await result.current.mutateAsync({
        userAttributes: { phone_number: '1234567890', address: '123 Main St' }
      });
    });

    expect(setBrazeUserAttributesFromSession).toHaveBeenCalledWith(
      {
        phone_number: '1234567890',
        address: { formatted: '123 Main St' }
      },
      defaultSession.user
    );
    expect(setBrazeUserAttributes).not.toHaveBeenCalled();
    expect(mockUpdateSession).toHaveBeenCalledWith(
      expect.objectContaining({
        phone_number: '1234567890',
        address: { formatted: '123 Main St' }
      })
    );
  });
});
