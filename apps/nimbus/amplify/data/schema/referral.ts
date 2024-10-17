import { a } from '@aws-amplify/backend';
import { joinReferralProgramHandler } from '../../functions/mutations/join-referral-program/resource';
import { updateReferralProfileHandler } from '../../functions/mutations/update-referral-profile/resource';
import { getReferralEarningsSummaryHandler } from '../../functions/queries/get-referral-earnings-summary/resource';
import { getReferralProfileHandler } from '../../functions/queries/get-referral-profile/resource';

export const referralSchema = {
  ReferralProfile: a.customType({
    referralCode: a.string().required(),
    paypalEmail: a.email().required()
  }),

  ReferralTransactionDetail: a.customType({
    customerCount: a.integer().required(),
    earnings: a.float().required(),
    leadsCount: a.integer().required(),
    transactionMonth: a.date().required(),
    visitorCount: a.integer().required()
  }),

  ReferralEarningsSummary: a.customType({
    currentMonthEarnings: a.integer().required(),
    totalCustomerCount: a.integer().required(),
    transactions: a
      .ref('ReferralTransactionDetail')
      .required()
      .array()
      .required(),
    totalLeadsCount: a.integer().required(),
    nextPayDay: a.date().required(),
    totalEarningsPaid: a.float().required(),
    totalVisitorCount: a.integer().required()
  }),

  getReferralProfile: a
    .query()
    .returns(a.ref('ReferralProfile'))
    .handler(a.handler.function(getReferralProfileHandler))
    .authorization((allow) => [allow.authenticated()]),

  getReferralEarningsSummary: a
    .query()
    .arguments({ startDate: a.date() })
    .returns(a.ref('ReferralEarningsSummary'))
    .handler(a.handler.function(getReferralEarningsSummaryHandler))
    .authorization((allow) => [allow.authenticated()]),

  updateReferralProfile: a
    .mutation()
    .arguments({
      paypalEmail: a.string(),
      referralCode: a.string()
    })
    .returns(a.ref('ReferralProfile'))
    .handler(a.handler.function(updateReferralProfileHandler))
    .authorization((allow) => [allow.authenticated()]),

  joinReferralProgram: a
    .mutation()
    .arguments({
      paypalEmail: a.string().required()
    })
    .returns(a.ref('ReferralProfile'))
    .handler(a.handler.function(joinReferralProgramHandler))
    .authorization((allow) => [allow.authenticated()])
};
