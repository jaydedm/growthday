import { IButton } from './button';
import { IDescription } from './description';
import { IHeader } from './header';
import { ILogo } from './logo';
import { IWelcomeVideo } from './welcome-video';

/**
 * Model definition for Onboarding-modal
 */
export interface IOnboardingModal {
  id: number;
  name: string;
  onboardingComponents: (
    | ({ __component: 'flow.header' } & IHeader)
    | ({ __component: 'flow.description' } & IDescription)
    | ({ __component: 'onboarding-modal.logo' } & ILogo)
    | ({ __component: 'onboarding-modal.button' } & IButton)
    | ({ __component: 'onboarding-modal.welcome-video' } & IWelcomeVideo)
  )[];
  createdAt?: string | null;
  updatedAt?: string | null;
  publishedAt?: string | null;
}
