import { a } from '@aws-amplify/backend';

export const meetupSchema = {
  MeetupLiveState: a.enum(['UPCOMING', 'LIVE', 'CANCELED', 'ENDED']),
  Meetup: a
    .model({
      slugId: a.id().required(),
      title: a.string().required(),
      visibility: a.ref('EntityVisibility').required(),
      owner: a
        .string()
        .authorization((allow) => [
          allow.owner().to(['create', 'read', 'delete']),
          allow.authenticated().to(['read'])
        ]),
      agenda: a.string().required(),
      liveState: a.ref('MeetupLiveState').required(),
      roomUrl: a.url(),
      startTime: a.datetime().required(),
      duration: a.float().required(),
      author: a.belongsTo('UserProfile', 'owner'),
      socialProof: a.hasOne('SocialProof', 'parentId')
    })
    .identifier(['slugId'])
    .authorization((allow) => [
      allow.guest().to(['read']),
      allow.publicApiKey().to(['read']),
      allow.authenticated().to(['read']),
      allow.group('content'),
      allow.owner()
    ])
    .disableOperations(['create'])
};
