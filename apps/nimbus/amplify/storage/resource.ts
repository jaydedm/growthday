import { defineStorage } from '@aws-amplify/backend';

export const storage = defineStorage({
  name: 'user-content',
  // reference: https://docs.amplify.aws/react/build-a-backend/storage/authorization/#for-gen-1-public-protected-and-private-access-pattern
  access: (allow) => ({
    'public/*': [allow.guest.to(['read']), allow.authenticated.to(['read'])],
    'protected/{entity_id}/*': [
      allow.authenticated.to(['read']),
      allow.entity('identity').to(['read', 'write', 'delete'])
    ],
    'private/{entity_id}/*': [
      allow.entity('identity').to(['read', 'write', 'delete'])
    ]
  })
});
