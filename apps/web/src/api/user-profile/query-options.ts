export function getUserProfileQueryKey() {
  return ['GetUserProfile'] as const;
}

export type GetUserProfileQueryKey = ReturnType<typeof getUserProfileQueryKey>;
