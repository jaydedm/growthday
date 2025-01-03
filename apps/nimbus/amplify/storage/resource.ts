import { defineStorage } from '@aws-amplify/backend';

export const storage = defineStorage({
  name: 'user-content',
  // reference: https://docs.amplify.aws/react/build-a-backend/storage/authorization/#for-gen-1-public-protected-and-private-access-pattern
  access: (allow) => ({
    'public/*': [
      allow.groups(['admin', 'content', 'dev']).to(['read', 'write', 'delete']),
      allow.guest.to(['read']),
      allow.authenticated.to(['read'])
    ],
    'protected/{entity_id}/*': [
      allow.groups(['admin', 'content', 'dev']).to(['read', 'write', 'delete']),
      allow.authenticated.to(['read']),
      allow.entity('identity').to(['read', 'write', 'delete'])
    ],
    'private/{entity_id}/*': [
      allow.groups(['admin', 'content', 'dev']).to(['read', 'write', 'delete']),
      allow.entity('identity').to(['read', 'write', 'delete'])
    ],
    // Special group for lambdas to migrate images from 2.0
    'migrated/*': [
      allow.groups(['admin', 'content', 'dev']).to(['read', 'write', 'delete']),
      allow.authenticated.to(['read', 'delete'])
    ]
  })
});
