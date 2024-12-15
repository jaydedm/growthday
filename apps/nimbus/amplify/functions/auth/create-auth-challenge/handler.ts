import { env } from '$amplify/env/create-auth-challenge';
import { Logger } from '@aws-lambda-powertools/logger';
import { LogLevel } from '@aws-lambda-powertools/logger/types';
import { CreateAuthChallengeTriggerHandler } from 'aws-lambda';
import { EmailTemplatesEnum, sendBrazeEmail } from '../../utils/email';

const logger = new Logger({
  logLevel: env.LOG_LEVEL as LogLevel,
  serviceName: 'create-auth-challenge'
});

export const handler: CreateAuthChallengeTriggerHandler = async (event) => {
  const { userName, request, response } = event;
  const { session, userAttributes } = request;
  const { email, 'custom:uuid': customUuid } = userAttributes;

  logger.info('Create auth challenge triggered', {
    username: userName,
    sessionLength: session?.length || 0
  });

  try {
    let otp: string;

    if (!session || session.length === 0) {
      logger.info('Generating new OTP for first attempt');

      // Generate a 6 digit OTP
      otp = Math.floor(100000 + Math.random() * 900000).toString();

      logger.debug('Generated OTP for user', {
        username: userName
      });

      await sendBrazeEmail({
        templateName: EmailTemplatesEnum['01_OTP_VERIFY'],
        properties: { otp },
        logger,
        customUuid
      });
    } else {
      logger.info('Reusing OTP from previous session', {
        username: userName,
        sessionLength: session.length
      });

      const [firstSession] = session;
      otp = firstSession.challengeMetadata as string;

      logger.debug('Retrieved existing OTP', {
        username: userName,
        sessionAttempt: session.length
      });
    }

    // Set challenge parameters
    response.privateChallengeParameters = { otp };
    response.challengeMetadata = otp;

    logger.info('Auth challenge created successfully', {
      username: userName,
      email,
      challengeCreated: true
    });

    return event;
  } catch (error: any) {
    logger.error('Error in create auth challenge', {
      error: error.message,
      username: userName
    });
    throw error;
  }
};
