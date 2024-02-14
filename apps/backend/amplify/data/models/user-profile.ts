import { a } from "@aws-amplify/backend";

export const UserProfileModel = a
  .model({
    displayName: a.string().required(),
    profilePic: a.url(),
    socialMediaLinks: a.customType({
      twitter: a.url(),
      linkedin: a.url(),
      facebook: a.url()
    })
  })
  .authorization([a.allow.owner(), a.allow.private().to(["read"])]);
