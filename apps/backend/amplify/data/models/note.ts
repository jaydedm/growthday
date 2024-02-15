import { a } from "@aws-amplify/backend";

export const NoteModel = a
  .model({
    note: a.string().required(),
    mediaTime: a.integer(),
    media: a.hasOne("Media")
  })
  .authorization([a.allow.owner()]);
