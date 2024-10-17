import { a } from '@aws-amplify/backend';
import { getDelphiJWTHandler } from '../../functions/queries/get-delphi-jwt/resource';

export const delphiSchema = {
  /**
   *  Mutation to renew cancelled offers
   */
  getDelphiJWT: a
    .query()
    .arguments({})
    .returns(a.customType({ token: a.string() }))
    .handler(a.handler.function(getDelphiJWTHandler))
    .authorization((allow) => [allow.authenticated()])
};
