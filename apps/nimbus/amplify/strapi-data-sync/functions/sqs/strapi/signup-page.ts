import { ISignup } from './signup';

/**
 * Model definition for signup-page
 */
export interface ISignupPage {
  id: number;
  lite?: ISignup;
  regular?: ISignup;
  createdAt?: string | null;
  updatedAt?: string | null;
  publishedAt?: string | null;
}
