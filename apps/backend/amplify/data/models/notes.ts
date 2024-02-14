import { a } from "@aws-amplify/backend";

export const NotesModel = a
  .model({
    note: a.string().required(),
    mediaTime: a.integer(),
    media: a.hasOne("Media")
  })
  .authorization([a.allow.owner()]);

/*
  background: null;
  courseId: 0;
  courseTitleUid: null;
  customIcon: null;
  id: "65bc267590fdaa057d0e8770";
  noteCategory: "GROWTH_GROUP";
  noteContent: "";
  notes: null;
  pinned: false;
  title: "Mastery Members Extended Session: February 1st GrowthDay LA!";
  titleUid: "growthday-la-with-brendon-february-mastery";
  topicId: 0;
  updatedTime: 1706832920454;
  videoId: null;
  vimeoChatUrl: null;
  vimeoUrl: null;
  wistiaId: null;
  wistiaUrl: null;
  */
