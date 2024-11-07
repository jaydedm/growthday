import { ReactNode } from 'react';

export type LayoutProps<T extends {} = {}> = {
  params: T & {
    lang: string;
  };
  children: ReactNode;
};

export type PageProps<Params extends {} = {}, SearchParams extends {} = {}> = {
  params: Params & {
    lang: string;
  };
  searchParams: SearchParams;
};

export type Nullable<T> = T | null | undefined;

export type OverridePathToArray<
  T,
  K extends string
> = K extends `${infer F}.${infer R}`
  ? F extends keyof T
    ? Omit<T, F> & { [P in F]: OverridePathToArray<T[F], R> }
    : T
  : { [P in keyof T]: P extends Extract<K, keyof T> ? T[P][] : T[P] };

export type User = {
  // identification attributes
  'cognito:username': string;
  'cognito:groups'?: UserRole[];
  id: string;
  sub: string;

  // custom attributes
  'custom:uuid'?: string;
  'custom:profile_completed'?: string;
  'custom:first_promoter_id'?: string;
  'custom:stripe_payment_id'?: string;
  'custom:stripe_customer_id'?: string;

  // standard mandatory attributes
  email: string;

  // standard optional attributes
  address?: { formatted: string };
  email_verified?: boolean;
  family_name?: string;
  given_name?: string;
  locale?: string;
  name?: string;
  phone_number?: string;
  phone_number_verified?: boolean;
  picture?: string;
  zoneinfo?: string;

  // standard attributes not-enabled in nimbus yet
  birthdate?: string;
  gender?: string;
  middle_name?: string;
  nickname?: string;
  preferred_username?: string;
  profile?: string;
  updated_at?: string;
  website?: string;

  // social identities
  identities: Array<{
    dateCreated: string;
    issuer?: string | null;
    primary: boolean;
    providerName: string;
    providerType: string;
    userId: string;
  }>;
};

export enum UserEntitlement {
  AUDIO_COURSES = "01_AUDIO_COURSES",
  VIDEO_COURSES = "01_VIDEO_COURSES",
  STARTER = "01_STARTER",
  MASTERY = "01_MASTERY",
  PRO = "01_PRO",
  CHPC = "03_CHPC",
  ULTRA = "06_ULTRA",
}

export type UserInfoAddress = {
  state?: string | null | undefined;
  country?: string | null | undefined;
  zipcode?: string | null | undefined;
};

export enum UserRole {
  Admin = 'admin',
  Dev = 'dev',
  Content = 'content'
}
