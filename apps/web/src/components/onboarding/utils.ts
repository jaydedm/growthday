import { UserProfileSelectionSetResponse } from '@/app/[lang]/(shell)/profile/api/user-profile/read/query-options';

export function isOnboardingComplete(
  userProfile: UserProfileSelectionSetResponse
) {
  const { intents, surveyCustCategory, surveyInterests } =
    userProfile.attributes || {};

  return Boolean(
    intents?.length && surveyCustCategory && surveyInterests?.length
  );
}
