import { IFile } from './file';
import { IReferralGuidelines } from './referral-guidelines';
import { IReferralStep } from './referral-step';

/**
 * Model definition for Referral Content
 */
export interface IReferralContent {
  id: number;
  navbarHeader?: string;
  header?: string;
  title?: string;
  subTitle?: string;
  description?: string;
  backgroundImage?: IFile;
  image?: IFile;
  step1?: IReferralStep;
  step2?: IReferralStep;
  step3?: IReferralStep;
  step4?: IReferralStep;
  guidelines?: IReferralGuidelines;
  createdAt?: string | null;
  updatedAt?: string | null;
  publishedAt?: string | null;
}
