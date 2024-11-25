import { env } from '$amplify/env/define-auth-challenge';
import { Logger } from '@aws-lambda-powertools/logger';
import { LogLevel } from '@aws-lambda-powertools/logger/types';
import { DefineAuthChallengeTriggerHandler } from 'aws-lambda';

const logger = new Logger({
  logLevel: env.LOG_LEVEL as LogLevel,
  serviceName: 'define-auth-challenge'
});

export const handler: DefineAuthChallengeTriggerHandler = async (event) => {
  const { userName, userPoolId, request, response } = event;
  const { session } = request;

  logger.info('Authentication challenge event received', {
    username: userName,
    userPoolId,
    sessionLength: session.length,
    sessionChallenges: session.map(({ challengeName }) => challengeName)
  });

  try {
    if (session.length === 0) {
      logger.info(
        'Starting new authentication session - initiating OTP challenge'
      );

      response.issueTokens = false;
      response.failAuthentication = false;
      response.challengeName = 'CUSTOM_CHALLENGE';

      logger.debug('Challenge response set', {
        challengeName: response.challengeName,
        issueTokens: response.issueTokens,
        failAuthentication: response.failAuthentication
      });
    } else {
      const [firstSession] = session;
      const { challengeName, challengeResult } = firstSession;

      if (
        session.length === 1 &&
        challengeName === 'CUSTOM_CHALLENGE' &&
        challengeResult
      ) {
        logger.info('OTP verification successful - issuing tokens', {
          username: userName,
          sessionLength: session.length
        });

        response.issueTokens = true;
        response.failAuthentication = false;

        logger.debug('Authentication successful response set', {
          issueTokens: response.issueTokens,
          failAuthentication: response.failAuthentication
        });
      } else if (
        session.length === 1 &&
        challengeName === 'CUSTOM_CHALLENGE' &&
        !challengeResult
      ) {
        logger.warn('OTP verification failed', {
          username: userName,
          sessionLength: session.length,
          challengeName
        });

        response.issueTokens = false;
        response.failAuthentication = true;

        logger.debug('Authentication failure response set', {
          issueTokens: response.issueTokens,
          failAuthentication: response.failAuthentication
        });
      } else {
        logger.error('Unexpected authentication state', {
          username: userName,
          sessionLength: session.length,
          sessionChallenges: session.map((result) => ({
            challengeName: result.challengeName,
            challengeResult: result.challengeResult
          }))
        });

        response.issueTokens = false;
        response.failAuthentication = true;

        logger.debug(
          'Authentication failure response set for unexpected state',
          {
            issueTokens: response.issueTokens,
            failAuthentication: response.failAuthentication
          }
        );
      }
    }

    // Log the final response state
    logger.info('Authentication challenge completed', {
      username: userName,
      issueTokens: response.issueTokens,
      failAuthentication: response.failAuthentication,
      challengeName: response.challengeName
    });

    return event;
  } catch (error: any) {
    // Log any unexpected errors
    logger.error('Error in define auth challenge', {
      error: error.message,
      username: userName,
      sessionLength: session.length
    });

    // Set failure response for unexpected errors
    response.issueTokens = false;
    response.failAuthentication = true;

    return event;
  }
};
