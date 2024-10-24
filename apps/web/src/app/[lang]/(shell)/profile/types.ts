import { UserProfileSelectionSetResponse } from './api/user-profile/read/query-options';

export type UserProfileProps = {
  profile: UserProfileSelectionSetResponse;
  isOwner?: boolean;
};
