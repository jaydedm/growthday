import * as encryptionSdk from '@aws-crypto/client-node';
import { Logger } from '@aws-lambda-powertools/logger';
import * as axios from 'axios';
import * as querystring from 'querystring';
import * as b64 from 'base64-js';

type BrazeConnectionInfo = {
  baseUrl: string;
  apiKey: string;
}

const ENCRYPTION_CLIENT = encryptionSdk.buildClient(encryptionSdk.CommitmentPolicy.REQUIRE_ENCRYPT_ALLOW_DECRYPT);
const GENERATOR_KEY_ID = process.env.KMS_KEY_ALIAS;
const KEY_IDS = [process.env.KMS_KEY_ARN as any];
const KEYRING = new encryptionSdk.KmsKeyringNode({ generatorKeyId: GENERATOR_KEY_ID, keyIds: KEY_IDS });
const LOGGER = new Logger();
const BRAZE_CAMPAIGN_ID = "bf46a18e-c09f-4cb8-b4a2-54dea978fcd7";

/**
 * Handler for Cognito Custom Email Sender.
 * This function customizes email messages sent by Cognito, for example, welcome emails or verification codes.
 *
 * @param event - The Cognito custom message trigger event
 * @param context - The Lambda execution context
 */
export async function handler(
  event: any,
): Promise<void> {
  LOGGER.info('Processing event');
  LOGGER.info(event);

  // Check the trigger source to determine what type of message to customize
  switch (event.triggerSource) {
    case 'CustomEmailSender_SignUp':
      LOGGER.info('Got signup event')
      break;

    case 'CustomEmailSender_ForgotPassword':
      LOGGER.info('Got forgot password event')
      await handlePasswordReset(event);
      break;

    case 'CustomEmailSender_ResendCode':
      LOGGER.info('Got resend code event')
      await handlePasswordReset(event);
      break;

    default:
      LOGGER.info(`Unhandled trigger source: ${event.triggerSource}. Nothing to do`);
      break;
  }
}

async function handlePasswordReset(event: any) {
  let plainTextCode;
  if (event.request.code) {
    plainTextCode = await decryptCode(event);
  }
  const body = {
    campaign_id: BRAZE_CAMPAIGN_ID,
    recipients: [{
      email: event.request.userAttributes.email,
      trigger_properties: {
        otp: plainTextCode
      },
    }]
  }
  const response = await brazeRequest('campaigns/trigger/send', 'POST', body);
}

async function getBrazeConnectionInformation(): Promise<BrazeConnectionInfo> {
  const params = {
    // secretID: process.env.BRAZE_NOTIFICATIONS_SECRET,
    secretId: querystring.escape(process.env.BRAZE_NOTIFICATIONS_SECRET as string)
  }

  const headers = {
    'X-Aws-Parameters-Secrets-Token': process.env.AWS_SESSION_TOKEN
  }

  const response = await axios.default.get(`http://localhost:2773/secretsmanager/get`, { headers, params });
  return JSON.parse(response.data.SecretString) as BrazeConnectionInfo;
}

async function decryptCode(event: any): Promise<string> {
  const { plaintext, messageHeader } = await ENCRYPTION_CLIENT.decrypt(KEYRING, b64.toByteArray(event.request.code));
  return plaintext.toString();
}

async function brazeRequest(endpoint: string, method: string, body: any) {
  const brazeConnectionInfo = await getBrazeConnectionInformation();
  const url = `${brazeConnectionInfo.baseUrl}/${endpoint}`;
  const headers = {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${brazeConnectionInfo.apiKey}`
  };
  LOGGER.info(`Sending request to Braze: ${url}`);
  LOGGER.info(body);
  const response = await axios.default.request({
    url,
    method,
    headers,
    data: body
  });
  LOGGER.info('Braze request statuscode ' + response.status);
  LOGGER.info('Braze request statusText ' + response.statusText);
  LOGGER.info('Braze response data');
  LOGGER.info(response.data);
  if (response.status !== 200 && response.status !== 201) {
    throw new Error(`Error sending request to Braze: ${response.status} ${response.statusText}`);
  }

  return response.data;
}
