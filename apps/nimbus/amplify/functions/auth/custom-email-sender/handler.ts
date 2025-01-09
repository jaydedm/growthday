import * as encryptionSdk from '@aws-crypto/client-node';
import { Logger } from '@aws-lambda-powertools/logger';
import axios from 'axios';
import * as b64 from 'base64-js';
import * as querystring from 'querystring';
import { extractBrazeUser } from '../../../events/functions/braze-email-events/handler';
import {
  BrazeExportUserRequest,
  brazeExportUsers,
  BrazeTrackRequest
} from '../../utils/braze';

type BrazeConnectionInfo = {
  baseUrl: string;
  apiKey: string;
};

type BrazeUserInfo = {
  externalId: string;
  brazeId: string;
};

const ENCRYPTION_CLIENT = encryptionSdk.buildClient(
  encryptionSdk.CommitmentPolicy.REQUIRE_ENCRYPT_ALLOW_DECRYPT
);

const GENERATOR_KEY_ID = process.env.KMS_KEY_ALIAS;
const KEY_IDS = [process.env.KMS_KEY_ARN as any];
const KEYRING = new encryptionSdk.KmsKeyringNode({
  generatorKeyId: GENERATOR_KEY_ID,
  keyIds: KEY_IDS
});

const LOGGER = new Logger();

// Allow the environment variable to be overridden for testing and runtime changes
const BRAZE_CAMPAIGN_ID =
  process.env.BRAZE_CAMPAIGN_ID || 'bf46a18e-c09f-4cb8-b4a2-54dea978fcd7';

/**
 * Handler for Cognito Custom Email Sender.
 */
export async function handler(event: any): Promise<void> {
  LOGGER.debug('Processing Cognito Custom Message Event', { event });

  try {
    switch (event.triggerSource) {
      case 'CustomEmailSender_SignUp':
        LOGGER.info('Handling SignUp trigger');
        break;

      case 'CustomEmailSender_ForgotPassword':
      case 'CustomEmailSender_ResendCode':
        LOGGER.info('Handling OTP trigger');
        await handleOtpEvent(event);
        break;

      case 'CustomEmailSender_UpdateUserAttribute':
        LOGGER.info('Handling UpdateUserAttribute trigger');
        await handleUpdateUserAttributes(event);
        break;

      default:
        LOGGER.warn('Unhandled trigger source', {
          triggerSource: event.triggerSource
        });
        break;
    }
  } catch (error) {
    LOGGER.error('Error handling event', { error });
    throw error;
  }
}

async function handleOtpEvent(event: any): Promise<void> {
  const brazeConnectionInfo = await getBrazeConnectionInformation();
  LOGGER.debug('Braze connection info', { brazeConnectionInfo });

  const email = event.request.userAttributes.email;
  LOGGER.info('Looking up Braze user by email', { email });

  const brazeExportRequest: BrazeExportUserRequest = {
    email_address: email,
    fields_to_export: ['external_id', 'braze_id', 'email']
  };

  const brazeUser = await getBrazeUser(
    brazeExportRequest,
    brazeConnectionInfo.apiKey
  );
  LOGGER.debug('Braze user', { brazeUser });
  await sendOtpCode(brazeUser, brazeConnectionInfo, event);
}

async function handleUpdateUserAttributes(event: any) {
  const brazeConnectionInfo = await getBrazeConnectionInformation();

  const userUuid = event['request']['userAttributes']['custom:uuid'];
  LOGGER.info('Looking up Braze user by uuid', { userUuid });
  const brazeExportUserRequest: BrazeExportUserRequest = {
    external_ids: [userUuid],
    fields_to_export: ['external_id', 'braze_id', 'email']
  };

  const newEmail = event.request.userAttributes.email;

  const brazeUserInfo = await getBrazeUser(
    brazeExportUserRequest,
    brazeConnectionInfo.apiKey
  );
  LOGGER.debug('Braze user', { brazeUserInfo });
  await updateBrazeUserEmail(brazeUserInfo, newEmail, brazeConnectionInfo);
  await sendOtpCode(brazeUserInfo, brazeConnectionInfo, event);
}

/**
 * Retrieves Braze connection information from AWS Secrets Manager in the managment account.
 * @returns The Braze connection information.
 */
async function getBrazeConnectionInformation(): Promise<BrazeConnectionInfo> {
  if (
    !process.env.BRAZE_NOTIFICATIONS_SECRET ||
    !process.env.AWS_SESSION_TOKEN
  ) {
    throw new Error(
      'Missing required environment variables for Braze connection'
    );
  }

  const response = await axios.get('http://localhost:2773/secretsmanager/get', {
    headers: {
      'X-Aws-Parameters-Secrets-Token': process.env.AWS_SESSION_TOKEN
    },
    params: {
      secretId: querystring.escape(process.env.BRAZE_NOTIFICATIONS_SECRET)
    }
  });

  return JSON.parse(response.data.SecretString) as BrazeConnectionInfo;
}

/**
 * Decrypts the encrypted OTP code.
 * @param encryptedCode - The base64-encoded encrypted OTP code.
 * @returns The decrypted OTP code as plain text.
 */
async function decryptCode(encryptedCode: string): Promise<string> {
  const { plaintext } = await ENCRYPTION_CLIENT.decrypt(
    KEYRING,
    b64.toByteArray(encryptedCode)
  );
  return plaintext.toString('utf-8');
}

/**
 * Sends a request to the Braze API.
 * @param url - The Braze API URL.
 * @param method - The HTTP method to use.
 * @param body - The request body.
 * @param apiKey - The Braze API key.
 *
 * TODO: migrate to shared Braze utilities
 */
async function sendBrazeRequest(
  url: string,
  method: string,
  body: any,
  apiKey: string
): Promise<any> {
  const headers = {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${apiKey}`
  };

  try {
    const response = await axios.request({
      url,
      method,
      headers,
      data: body
    });
    LOGGER.info('Braze API request successful', { status: response.status });
    LOGGER.debug('Braze API response', { response });
    return response.data;
  } catch (error) {
    LOGGER.error('Braze API request failed', { error });
    throw new Error('Failed to communicate with Braze API');
  }
}

/**
 * Get the Braze user.
 * @param brazeUserRequest - The Braze user request.
 *
 */
async function getBrazeUser(
  brazeUserRequest: BrazeExportUserRequest,
  brazeApiKey: string
): Promise<BrazeUserInfo> {
  const exportResponse = await brazeExportUsers(
    brazeUserRequest,
    LOGGER,
    brazeApiKey
  );
  const brazeUser = extractBrazeUser(exportResponse.data);
  if (!brazeUser?.braze_id && !brazeUser?.external_id) {
    // TODO: In this case we cannot send an email so we need to create the user in Braze first?
    // Lambdas need to fail loud to tell the service the invocation failed and get cloudwatch
    // updated correctly
    throw new Error(`User does not exist in Braze`);
  }
  return {
    externalId: brazeUser?.external_id as any,
    brazeId: brazeUser?.braze_id as any
  };
}

/**
 * Update the Braze user email.
 * @param brazeUserInfo - The Braze user info.
 * @param newEmail - The new email.
 * @param brazeConnectionInfo - The Braze connection info.
 *
 */
async function updateBrazeUserEmail(
  brazeUserInfo: BrazeUserInfo,
  newEmail: string,
  brazeConnectionInfo: BrazeConnectionInfo
) {
  LOGGER.info('Updating Braze user email');
  const trackRequest: BrazeTrackRequest = {
    attributes: [
      {
        external_id: brazeUserInfo.externalId,
        _update_existing_only: true,
        email: newEmail
      }
    ]
  };
  await sendBrazeRequest(
    brazeConnectionInfo.baseUrl + '/users/track',
    'POST',
    trackRequest,
    brazeConnectionInfo.apiKey
  );
}

/**
 * Send the OTP code to the user.
 * @param brazeUserInfo - The Braze user info.
 * @param brazeConnectionInfo - The Braze connection info.
 * @param event - The event.
 *
 */
async function sendOtpCode(
  brazeUserInfo: BrazeUserInfo,
  brazeConnectionInfo: BrazeConnectionInfo,
  event: any
) {
  LOGGER.info('Sending OTP code');
  LOGGER.debug('Decrypting OTP code');
  const plainTextCode = event.request.code
    ? await decryptCode(event.request.code)
    : undefined;

  const body = {
    campaign_id: BRAZE_CAMPAIGN_ID,
    recipients: [
      {
        external_user_id: brazeUserInfo.externalId,
        trigger_properties: {
          otp: plainTextCode
        }
      }
    ]
  };

  await sendBrazeRequest(
    brazeConnectionInfo.baseUrl + '/campaigns/trigger/send',
    'POST',
    body,
    brazeConnectionInfo.apiKey
  );
}
