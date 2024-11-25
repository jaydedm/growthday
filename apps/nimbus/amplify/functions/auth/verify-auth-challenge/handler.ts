import { env } from '$amplify/env/verify-auth-challenge';
import { Logger } from '@aws-lambda-powertools/logger';
import { LogLevel } from '@aws-lambda-powertools/logger/types';
import { VerifyAuthChallengeResponseTriggerHandler } from 'aws-lambda';

const logger = new Logger({
  logLevel: env.LOG_LEVEL as LogLevel,
  serviceName: 'verify-auth-challenge'
});

export const handler: VerifyAuthChallengeResponseTriggerHandler = async (
  event
) => {
  const { userName, request, response } = event;
  const { privateChallengeParameters, challengeAnswer } = request;
  const { otp: expectedOTP } = privateChallengeParameters;

  logger.info('Verifying auth challenge', {
    username: userName,
    hasExpectedOTP: !!expectedOTP,
    hasSuppliedOTP: !!challengeAnswer
  });

  try {
    const isOTPCorrect = expectedOTP === challengeAnswer;
    response.answerCorrect = isOTPCorrect;

    logger.info('Auth challenge verification completed', {
      username: userName,
      verificationResult: isOTPCorrect
    });

    return event;
  } catch (error: any) {
    logger.error('Error in verify auth challenge', {
      error: error.message,
      username: userName,
      hasExpectedOTP: !!expectedOTP,
      hasSuppliedOTP: !!challengeAnswer
    });

    response.answerCorrect = false;

    logger.info('Auth challenge verification failed due to error', {
      username: userName,
      verificationResult: false
    });

    throw error;
  }
};
