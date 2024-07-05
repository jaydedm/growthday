const mockSessionValue = {
  update: jest.fn(),
  data: null,
  status: 'unauthenticated',
};

export const useSession = jest.fn(() => mockSessionValue);

export const signIn = jest.fn().mockResolvedValue(undefined);

export const signOut = jest.fn().mockResolvedValue(undefined);

export const SessionProvider = jest.fn((props) => {
  return props.children;
});
