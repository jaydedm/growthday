import { a } from '@aws-amplify/backend';
import { updateCognitoUserHandler } from '../../functions/mutations/update-cognito-user/resource';

export const cognitoUserSchema = {
  updateCognitoUser: a
    .mutation()
    .arguments({
      phoneNumber: a.phone(),
      password: a.string().required()
    })
    .returns(a.boolean())
    .authorization((allow) => [allow.authenticated()])
    .handler(a.handler.function(updateCognitoUserHandler))
};
