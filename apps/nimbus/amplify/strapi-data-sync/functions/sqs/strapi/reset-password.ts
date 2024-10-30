import { IFile } from './file';

/**
 * Model definition for Reset Password
 */
export interface IResetPassword {
  id: number;
  title?: string;
  instructionsReset?: string;
  signInCTAText?: string;
  backToLoginCTAText?: string;
  mainImage?: IFile;
  successTitle?: string;
  successDescription?: string;
  successCTAText?: string;
  confirmPasswordTitle?: string;
  confirmPasswordInstructions?: string;
  confirmPasswordCTA?: string;
  createdAt?: string | null;
  updatedAt?: string | null;
  publishedAt?: string | null;
}
