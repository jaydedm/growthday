import { a } from '@aws-amplify/backend';
import { completeProfileHandler } from '../../functions/auth/complete-profile/resource';

export const cognitoUserSchema = {
  completeProfile: a
    .mutation()
    .arguments({
      given_name: a.string(),
      family_name: a.string(),
      phone_number: a.string(),
      password: a.string()
    })
    .returns(
      a.customType({
        given_name: a.string(),
        family_name: a.string(),
        name: a.string(),
        phone_number: a.string()
      })
    )
    .authorization((allow) => [allow.authenticated()])
    .handler(a.handler.function(completeProfileHandler))
};
