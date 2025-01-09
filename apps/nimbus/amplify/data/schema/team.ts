import { a } from '@aws-amplify/backend';
import { cancelTeamMemberRenewals } from '../../functions/mutations/teams/cancel-team-member-renewals/resource';
import { inviteTeamMembersHandler } from '../../functions/mutations/teams/invite-team-members/resource';
import { purchaseTeamSeatsHandler } from '../../functions/mutations/teams/purchase-team-seats/resource';
import { purchaseTeamHandler } from '../../functions/mutations/teams/purchase-team/resource';

export const teamSchema = {
  TeamSubscriptionState: a.enum(['CANCELED', 'ACTIVE']),
  TeamMember: a
    .model({
      email: a.email(),
      teamId: a.id().required(),
      firstName: a.string(),
      lastName: a.string(),
      subscriptionState: a.ref('TeamSubscriptionState'),
      team: a.belongsTo('Team', 'teamId'),
      owner: a.string().required()
    })
    .secondaryIndexes((index) => [
      index('owner').sortKeys(['teamId']),
      index('teamId').sortKeys(['firstName', 'lastName'])
    ])
    .authorization((allow) => [
      allow.owner().to(['read']),
      allow.group('content'),
      allow.authenticated().to(['read'])
    ]),
  Team: a
    .model({
      version: a.integer().default(1),
      id: a.id().required(),
      totalSeats: a.integer(),
      usedSeats: a.integer(),
      owner: a
        .string()
        .required()
        .authorization((allow) => [
          allow.authenticated().to(['read']),
          allow.group('content'),
          allow.owner().to(['read'])
        ]),
      members: a.hasMany('TeamMember', 'teamId'),
      stripePriceId: a.string(),
      subscriptionId: a.string(),
      subscriptionItemId: a.string(),
      // Flag to enforce mutex between invitation workflows
      invitationState: a.enum(['PENDING', 'PROCESSED']),
      subscriptionState: a.ref('TeamSubscriptionState')
    })
    .disableOperations(['subscriptions'])
    .secondaryIndexes((index) => [index('owner')])
    .authorization((allow) => [
      allow.owner(),
      allow.group('content'),
      allow.authenticated().to(['read'])
    ]),

  PurchaseTeamResponse: a.customType({
    success: a.boolean().required(),
    message: a.string().required(),
    requiresAction: a.boolean().required(),

    // (Optional) Team attributes
    teamId: a.string(),
    subscriptionId: a.string(),
    subscriptionItemId: a.string(),

    // (Optional) Intent attributes
    stripeIntentId: a.string(),
    stripeIntentClientSecret: a.string(),
    stripeIntentType: a.string()
  }),

  purchaseTeam: a
    .mutation()
    .arguments({
      totalSeats: a.integer().required(),
      priceId: a.string().required(),

      // (Optional) Team attributes
      teamId: a.string(),
      subscriptionId: a.string(),
      subscriptionItemId: a.string(),

      // (Optional) Intent attributes
      stripeIntentId: a.string(),
      stripeIntentType: a.string()
    })
    .returns(a.ref('PurchaseTeamResponse'))
    .handler(a.handler.function(purchaseTeamHandler))
    .authorization((allow) => [allow.authenticated()]),

  inviteTeamMembers: a
    .mutation()
    .arguments({
      firstNames: a.string().array(),
      lastNames: a.string().array(),
      emails: a.string().array(),
      teamId: a.string().required()
    })
    .returns(
      a.customType({
        executionArn: a.string()
      })
    )
    .handler(a.handler.function(inviteTeamMembersHandler))
    .authorization((allow) => [allow.authenticated()]),
  cancelTeamMemberRenewals: a
    .mutation()
    .arguments({
      ids: a.string().array(),
      teamId: a.string()
    })
    .returns(a.customType({ ids: a.string().array() }))
    .handler(a.handler.function(cancelTeamMemberRenewals))
    .authorization((allow) => [allow.authenticated()]),
  purchaseTeamSeats: a
    .mutation()
    .arguments({
      totalSeats: a.integer().required(),
      teamId: a.string().required()
    })
    .returns(a.ref('Team'))
    .handler(a.handler.function(purchaseTeamSeatsHandler))
    .authorization((allow) => [allow.authenticated()])
};
