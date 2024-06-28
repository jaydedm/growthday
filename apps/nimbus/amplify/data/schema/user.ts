import { a } from '@aws-amplify/backend';

export const userSchema = {
  SocialMediaLinks: a.customType({
    twitter: a.url(),
    linkedin: a.url(),
    facebook: a.url()
  }),
  EntityLike: a
    .model({
      entityId: a.id().required(),
      userProfileId: a.id().required(),
      socialProof: a.belongsTo('SocialProof', 'entityId'),
      userProfile: a.belongsTo('UserProfile', 'userProfileId')
    })
    .secondaryIndexes((index) => [
      // It should be possible to check if a user like a certain post by entityId and userProfileId
      // Hence combined index with has key entityId and sort key on userProfileId
      index('entityId').sortKeys(['userProfileId']),
      index('userProfileId')
    ])
    .authorization((allow) => [
      allow.authenticated().to(['read']),
      allow.guest().to(['read']),
      allow.publicApiKey().to(['read']),

      allow.group('content'),
      allow.owner()
    ]),
  CommentLike: a
    .model({
      commentId: a.id().required(),
      userProfileId: a.id().required(),
      socialProof: a.belongsTo('SocialProof', 'commentId'),
      userProfile: a.belongsTo('UserProfile', 'userProfileId')
    })
    .secondaryIndexes((index) => [
      // Add a composite key on comment like based on comment ID and userProfile ID
      // So that model can be queried to check if a user has likes a comment
      index('commentId').sortKeys(['userProfileId']),
      index('userProfileId')
    ])
    .authorization((allow) => [
      allow.guest().to(['read']),
      allow.publicApiKey().to(['read']),
      allow.authenticated().to(['read']),

      allow.group('content'),
      allow.owner()
    ]),
  ProfileImage: a.customType({
    height: a.integer(),
    width: a.integer(),
    url: a.url().required()
  }),
  UserProfile: a
    .model({
      owner: a.string().required(),
      displayName: a.string().required(),
      profileImage: a.ref('ProfileImage'),
      socialMediaLinks: a.ref('SocialMediaLinks'),
      entityLikes: a.hasMany('EntityLike', 'userProfileId'),
      commentLikes: a.hasMany('CommentLike', 'userProfileId'),
      comments: a.hasMany('Comment', 'owner')
    })
    .identifier(['owner'])
    .authorization((allow) => [
      allow.guest().to(['read']),
      allow.publicApiKey().to(['read']),
      allow.authenticated().to(['read']),

      allow.group('content'),
      allow.owner()
    ])
};
