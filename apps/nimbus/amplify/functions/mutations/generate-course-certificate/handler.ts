import { Logger } from '@aws-lambda-powertools/logger';
import { LogLevel } from '@aws-lambda-powertools/logger/types';
import { env } from '$amplify/env/generate-course-certificate';
import { LambdaClient, InvokeCommand } from '@aws-sdk/client-lambda';
import type { Schema } from '../../../data/resource';
import { v4 as uuidv4 } from 'uuid';
import { AppSyncIdentityCognito } from 'aws-lambda/trigger/appsync-resolver';
import { getEnvVarBySuffix } from '../../../utils/get-env-var-by-suffix';
import { assertAuthValidation } from '../../utils/validations';
import { appsyncClient } from '../../utils/appsync-client'; // Utility to interact with AppSync
import { createCourseCertificate, getCourseCertificate } from './graphql'; // Import the GraphQL mutation
import { GraphQLResult } from 'aws-amplify/api';
import { generateCertificateLambdaArn } from '../../../utils/certificate-generation';

// Set up logger
const LOGGER = new Logger({
  serviceName: 'generate-course-certificate',
  logLevel: (process.env.LOG_LEVEL as LogLevel) || 'INFO'
});

const ENDPOINT: string | undefined = getEnvVarBySuffix(
  env,
  'DATA_GRAPHQL_ENDPOINT'
);

const CERTIFICATE_CLOUDFRONT_BASE_URL =
  'https://d3875npme7fofi.cloudfront.net/certificates';
const LAMBDA_CLIENT = new LambdaClient({});

type CourseCertificate = Schema['CourseCertificate']['type'];

/**
 * Lambda handler function for adding a message to a chat room.
 *
 * @param {any} event - The event object containing input arguments and identity.
 * @returns {Promise<CourseCertificate | null | undefined>} - Returns the created message, or null if an error occurs.
 */
export const handler: Schema['generateCourseCertificate']['functionHandler'] =
  async (event) => {
    if (!ENDPOINT) {
      LOGGER.error('Unable to find the GraphQL endpoint: ', process.env);
      return null;
    }

    const { entityId, fullName } = event.arguments;

    try {
      // Validate the user's authentication.
      assertAuthValidation(event);
      const { sub } = event.identity as AppSyncIdentityCognito;
      LOGGER.info('Checking for existing certificate');
      const existingCertificate = await getExistingCertificate(sub, entityId);
      if (existingCertificate) {
        return existingCertificate;
      }
      const certificateId = uuidv4();
      const requestBody = {
        courseName: entityId,
        id: certificateId,
        date: new Date().toDateString(),
        userName: fullName
      };
      LOGGER.info('Invoking certificate generation lambda');
      const invokeCommand = new InvokeCommand({
        FunctionName: generateCertificateLambdaArn,
        InvocationType: 'Event',
        Payload: JSON.stringify(requestBody)
      });
      await LAMBDA_CLIENT.send(invokeCommand); // async invoke, there is no response
      const certificateUrl = `${CERTIFICATE_CLOUDFRONT_BASE_URL}/${certificateId}/high-res.png`;

      LOGGER.info('Calling AppSync API');
      const result = (await appsyncClient.graphql<CourseCertificate>({
        query: createCourseCertificate,
        variables: {
          entityId,
          owner: sub,
          userProfileId: sub,
          image: {
            url: certificateUrl,
            cdnId: certificateId
          }
        }
      })) as GraphQLResult<{ createCourseCertificate: CourseCertificate }>;
      LOGGER.info('Appsync Response:', JSON.stringify(result));
      return result.data?.createCourseCertificate ?? null;
    } catch (error) {
      LOGGER.error('Error creating course certificate:', error as Error);
      return null;
    }
  };

async function getExistingCertificate(
  owner: string,
  entityId: string
): Promise<CourseCertificate | undefined> {
  const result = (await appsyncClient.graphql<CourseCertificate>({
    query: getCourseCertificate,
    variables: {
      entityId,
      owner
    }
  })) as GraphQLResult<{ getCourseCertificate: CourseCertificate }>;
  LOGGER.debug('Appsync Response:');
  LOGGER.debug(JSON.stringify(result));
  if (result.data?.getCourseCertificate) {
    return result.data.getCourseCertificate;
  }
}
