import { renderHook, act } from '@testing-library/react';
import { useConfirmUserEmailChange } from './confirm';
import { useAuthStore } from '@/stores/auth-store-provider';
import { useMutation } from '@tanstack/react-query';
import { confirmUserAttribute } from '@aws-amplify/auth';
import { setBrazeUserAttributes } from '@/libs/braze/set-user-attributes';

jest.mock('@/stores/auth-store-provider', () => ({
  useAuthStore: jest.fn()
}));

jest.mock('@aws-amplify/auth', () => ({
  confirmUserAttribute: jest.fn()
}));

jest.mock('@tanstack/react-query', () => ({
  useMutation: jest.fn()
}));

jest.mock('@/libs/braze/set-user-attributes', () => ({
  setBrazeUserAttributes: jest.fn()
}));

describe('useConfirmUserEmailChange', () => {
  const mockUpdateSession = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
    (useAuthStore as jest.Mock).mockReturnValue({
      set: {
        refreshSession: mockUpdateSession
      }
    });
  });

  it('should call confirmUserAttribute with the correct parameters', async () => {
    const mockMutate = jest.fn().mockResolvedValue({});
    (useMutation as jest.Mock).mockImplementation(({ mutationFn }) => {
      return {
        mutateAsync: mutationFn
      };
    });

    const { result } = renderHook(() => useConfirmUserEmailChange());

    await act(async () => {
      await result.current.mutateAsync({
        newEmail: 'newemail@example.com',
        code: '123456'
      });
    });

    expect(confirmUserAttribute).toHaveBeenCalledWith({
      userAttributeKey: 'email',
      confirmationCode: '123456'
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

    const { result } = renderHook(() => useConfirmUserEmailChange());

    await act(async () => {
      await result.current.mutateAsync({
        newEmail: 'newemail@example.com',
        code: '123456'
      });
    });

    expect(setBrazeUserAttributes).toHaveBeenCalledWith({
      email: 'newemail@example.com'
    });
    expect(mockUpdateSession).toHaveBeenCalled();
  });
});
