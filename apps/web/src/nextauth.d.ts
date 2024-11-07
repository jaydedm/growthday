import { User } from '@/types';

declare module 'next-auth' {
  interface Session {
    idToken: string;
    accessToken: string;
    user: User;
    error?: 'RefreshAccessTokenError';
  }
}

declare module '@auth/core/jwt' {
  interface JWT {
    idToken: string;
    accessToken: string;
    refreshToken: string;
    error?: 'RefreshAccessTokenError';
  }
}
