import { generatePassword } from '@/app/[lang]/(auth)/utils/generate-password';
import { authenticateUser } from '@/libs/cognito/authenticate-user';
import { getCognitoPool } from './cognito-utils';
import {
  CognitoUserSession,
  CognitoUserAttribute,
  NodeCallback,
  ISignUpResult,
  ClientMetadata
} from 'amazon-cognito-identity-js';

export type CreateUserInput = {
  email: string;
  locale: string;
  captcha: string;
  zoneinfo: string;
  isRecaptchaEnabled: boolean;
};

export async function createUser(input: CreateUserInput) {
  const userPool = getCognitoPool();
  const password = generatePassword();

  const userAttributes: CognitoUserAttribute[] = [
    new CognitoUserAttribute({
      Name: 'email',
      Value: input.email
    }),
    new CognitoUserAttribute({
      Name: 'zoneinfo',
      Value: input.zoneinfo
    }),
    new CognitoUserAttribute({
      Name: 'locale',
      Value: input.locale
    })
  ];

  const validationData: CognitoUserAttribute[] = [
    new CognitoUserAttribute({
      Name: 'captcha',
      Value: input.captcha
    })
  ];

  const clientMetadata: ClientMetadata = input.isRecaptchaEnabled
    ? {}
    : {
        bypassCaptcha: 'true'
      };

  return new Promise<CognitoUserSession>((onSuccess, onFailure) => {
    const callbacks: NodeCallback<Error, ISignUpResult> = (err, result) => {
      if (err) {
        onFailure(err);
      } else if (result) {
        try {
          const session = authenticateUser({ email: input.email, password });
          onSuccess(session);
        } catch (error) {
          onFailure(error);
        }
      }
    };

    userPool.signUp(
      input.email,
      password,
      userAttributes,
      validationData,
      callbacks,
      clientMetadata
    );
  });
}
