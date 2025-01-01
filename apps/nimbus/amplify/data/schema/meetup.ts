import { a } from '@aws-amplify/backend';
import {
  joinMeetupHandler,
  startMeetupHandler
} from '../../functions/mutations/meetups/resource';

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
      thumbnail: a.customType({
        height: a.integer(),
        width: a.integer(),
        url: a.url().required()
      }),
      roomUrl: a.url(),
      startTime: a.datetime().required(),
      endTime: a.datetime().required(),
      duration: a.float().required(),
      chatRoomId: a.string(),
      author: a.belongsTo('UserProfile', 'owner'),
      rsvpCount: a.integer().default(0),
      rsvps: a.hasMany('EventRsvp', 'meetupId'),
      hostReferralId: a.string(),
      version: a.integer().default(1)
    })
    .identifier(['slugId'])
    .authorization((allow) => [
      allow.guest().to(['read']),
      allow.publicApiKey().to(['read']),
      allow.authenticated().to(['read']),
      allow.group('content'),
      allow.owner()
    ])
    .secondaryIndexes((index) => [
      index('liveState').sortKeys(['startTime']),
      index('owner').sortKeys(['startTime'])
    ]),

  searchMeetups: a
    .query()
    .arguments({
      query: a.string(),
      liveState: a.string().array(),
      visibility: a.string().array(),
      hosting: a.boolean(),
      from: a.integer(),
      size: a.integer(),
      sortField: a.string(),
      sortDirection: a.enum(['asc', 'desc'])
    })
    .returns(a.ref('Meetup').array())
    .authorization((allow) => [allow.publicApiKey(), allow.authenticated()])
    .handler(
      a.handler.custom({
        dataSource: 'MeetupHttpDataSource',
        entry: '../resolvers/search-meetups.js'
      })
    ),
  StartMeetupResponse: a.customType({
    token: a.string(),
    url: a.string(),
    chatRoomId: a.string()
  }),
  startMeetup: a
    .mutation()
    .arguments({
      slugId: a.string().required()
    })
    .returns(a.ref('StartMeetupResponse'))
    .handler(a.handler.function(startMeetupHandler))
    .authorization((allow) => allow.authenticated()),
  JoinMeetupResponse: a.customType({
    token: a.string()
  }),

  joinMeetup: a
    .mutation()
    .arguments({
      slugId: a.string().required()
    })
    .returns(a.ref('JoinMeetupResponse'))
    .handler(a.handler.function(joinMeetupHandler))
    .authorization((allow) => allow.authenticated())
};
