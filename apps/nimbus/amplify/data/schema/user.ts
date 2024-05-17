import { a } from "@aws-amplify/backend";

export const userSchema = a.schema({
  SocialMediaLinks: a.customType({
    twitter: a.url(),
    linkedin: a.url(),
    facebook: a.url(),
  }),
  EntityLike: a
    .model({
      entityId: a.id().required(),
      userProfileId: a.id().required(),
      entity: a.belongsTo("SocialProof", "entityId"),
      userProfile: a.belongsTo("UserProfile", "userProfileId"),
    })
    .secondaryIndexes((index) => [
      index("entityId").queryField("likesByEntityId").name("likesByEntityId"),
      index("userProfileId")
        .queryField("entityLikesByUserProfileId")
        .name("entityLikesByUserProfileId"),
    ])
    .authorization((allow) => [
      allow.guest().to(["read"]),
      allow.publicApiKey().to(["read"]),
      allow.authenticated().to(["read"]),

      allow.group("content"),
      allow.owner(),
    ]),
  CommentLike: a
    .model({
      commentId: a.id().required(),
      userProfileId: a.id().required(),
      comment: a.belongsTo("Comment", "commentId"),
      userProfile: a.belongsTo("UserProfile", "userProfileId"),
    })
    .secondaryIndexes((index) => [
      index("commentId")
        .queryField("likesByCommentId")
        .name("likesByCommentId"),
      index("userProfileId")
        .queryField("commentLikesByUserProfileId")
        .name("commentLikesByUserProfileId"),
    ])
    .authorization((allow) => [
      allow.guest().to(["read"]),
      allow.publicApiKey().to(["read"]),
      allow.authenticated().to(["read"]),

      allow.group("content"),
      allow.owner(),
    ]),
  ProfileImage: a.customType({
    height: a.integer(),
    width: a.integer(),
    url: a.url().required(),
  }),
  UserProfile: a
    .model({
      owner: a.string().required(),
      displayName: a.string().required(),
      profileImage: a.ref("ProfileImage"),
      socialMediaLinks: a.ref("SocialMediaLinks"),
      entityLikes: a.hasMany("EntityLike", "userProfileId"),
      commentLikes: a.hasMany("CommentLike", "userProfileId"),
      comments: a.hasMany("Comment", "owner"),
    })
    .identifier(["owner"])
    .authorization((allow) => [
      allow.guest().to(["read"]),
      allow.publicApiKey().to(["read"]),
      allow.authenticated().to(["read"]),

      allow.group("content"),
      allow.owner(),
    ]),
});
