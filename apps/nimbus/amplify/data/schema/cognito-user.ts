import { a } from "@aws-amplify/backend";
import { updateCognitoUserHandler } from "../../functions/mutations/update-cognito-user/resource";

export const cognitoUserSchema = {
  updateCognitoUser: a
    .mutation()
    .arguments({
      name: a.string().required(),
      phoneNumber: a.phone().required(),
      password: a.string().required(),
    })
    .returns(a.boolean())
    .authorization((allow) => [allow.authenticated()])
    .handler(a.handler.function(updateCognitoUserHandler)),
};
