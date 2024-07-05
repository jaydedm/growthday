import { User } from '@/types';

declare module 'next-auth' {
  interface Session {
    accessToken: string;
    idToken: string;
    user: User;
    error?: 'RefreshAccessTokenError';
  }
}

declare module '@auth/core/jwt' {
  interface JWT extends User {
    accessToken: string;
    idToken: string;
    refreshToken: string;
    expiresAt: number;
    error?: 'RefreshAccessTokenError';
  }
}
