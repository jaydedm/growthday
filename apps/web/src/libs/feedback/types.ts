import { useUserbackUtils } from './hooks/use-userback-utils';

export type UserbackUtils = ReturnType<typeof useUserbackUtils>;

export type FeedbackFormProps = {
  userbackUtils: UserbackUtils;
  isLoading: boolean;
};

export type FeedbackFormValues = {
  type: 'support' | 'bug' | 'feedback';
  supportTopic: string;
  feedbackType: string;
  bugLocation: string;
  title: string;
  message: string;
};
