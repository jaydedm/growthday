import { a } from "@aws-amplify/backend";

export const NoteModel = a
  .model({
    content: a.string().required(),
    mediaTime: a.integer(),
    media: a.hasOne("Media")
  })
  .authorization([a.allow.owner()]);
