import { a } from '@aws-amplify/backend';
import { purchaseTeamHandler } from '../../functions/mutations/teams/purchase-team/resource';

export const teamSchema = {
  TeamMember: a
    .model({
      email: a.email(),
      teamId: a.id().required(),
      firstName: a.string(),
      lastName: a.string(),
      subscriptionState: a.enum(['CANCELED', 'ACTIVE']),
      createdAt: a.datetime().required(),
      team: a.belongsTo('Team', 'teamId')
    })
    .secondaryIndexes((index) => [index('teamId').sortKeys(['createdAt'])])
    .authorization((allow) => [
      allow.owner(),
      allow.group('content'),
      allow.authenticated().to(['read']),
      allow.publicApiKey().to(['read'])
    ]),
  Team: a
    .model({
      id: a.id().required(),
      totalSeats: a.integer(),
      usedSeats: a.integer(),
      owner: a.string().required(),
      members: a.hasMany('TeamMember', 'teamId'),
      stripePriceId: a.string(),
      subscriptionId: a.string()
    })
    .secondaryIndexes((index) => [index('owner')])
    .authorization((allow) => [
      allow.owner(),
      allow.group('content'),
      allow.authenticated().to(['read']),
      allow.publicApiKey().to(['read'])
    ]),
  purchaseTeam: a
    .mutation()
    .arguments({
      totalSeats: a.integer().required(),
      priceId: a.string().required()
    })
    .returns(a.ref('Team'))
    .handler(a.handler.function(purchaseTeamHandler))
    .authorization((allow) => [allow.authenticated()])
};
