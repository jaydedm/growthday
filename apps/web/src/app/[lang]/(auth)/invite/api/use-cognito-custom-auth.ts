import { getCognitoUser } from '@/libs/cognito/cognito-utils';
import { useAuthStore } from '@/stores/auth-store-provider';
import { SignInTokensInput } from '@/stores/auth-store';
import { AuthFlowType } from '@/types';
import {
  AuthenticationDetails,
  CognitoUserSession
} from 'amazon-cognito-identity-js';
import { useCallback, useMemo } from 'react';
import { useBoolean } from 'usehooks-ts';

export function useCognitoCustomAuth(email: string) {
  const authStore = useAuthStore();
  const cognitoUser = useMemo(
    () => getCognitoUser(email, AuthFlowType.CUSTOM_AUTH),
    [email]
  );
  const { value: otpSent, setValue: setOtpSent } = useBoolean();

  const initiateAuth = useCallback(async () => {
    await new Promise<void>((onSuccess, onFailure) => {
      const authenticationDetails = new AuthenticationDetails({
        Username: email
      });
      cognitoUser.initiateAuth(authenticationDetails, {
        customChallenge: () => onSuccess(),
        onSuccess: () => onSuccess(),
        onFailure
      });
    });
    setOtpSent(true);
  }, [cognitoUser, email, setOtpSent]);

  const sendChallengeAnswer = useCallback(
    async (otp?: string) => {
      const response = await new Promise<CognitoUserSession>(
        (onSuccess, onFailure) => {
          cognitoUser.sendCustomChallengeAnswer(otp, {
            onSuccess,
            onFailure
          });
        }
      );
      const tokensInput: SignInTokensInput = {
        accessToken: response.getAccessToken().getJwtToken(),
        refreshToken: response.getRefreshToken().getToken(),
        idToken: response.getIdToken().getJwtToken()
      };
      await authStore.set.signIn(tokensInput);
    },
    [authStore.set, cognitoUser]
  );

  return {
    cognitoUser,
    otpSent,
    initiateAuth,
    sendChallengeAnswer
  };
}
