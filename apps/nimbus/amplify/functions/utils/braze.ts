import { Logger } from '@aws-lambda-powertools/logger';
import { getParameter } from '@aws-lambda-powertools/parameters/ssm';
import axios, { AxiosResponse } from 'axios';
import { sendBrazeEventsToRudderStack } from '../../events/common/client/rudderstack-client';
import {
  BrazeCustomEvent,
  BrazePurchase,
  BrazeUserAttributes
} from '../../events/common/types/types-braze';

const BRAZE_URL = 'https://rest.iad-07.braze.com';
/**
 * Axios instance configured for making requests to the Braze API.
 * The base URL is set to the Braze SDK endpoint.
 */
export const brazeAxios = axios.create({
  baseURL: BRAZE_URL
});

/**
 * Parameter Store key used to fetch the Braze API key from AWS SSM Parameter Store.
 */
const parameterStoreKey = '/amplify/nimbus/function/prod/braze-api-key';

/**
 * Cached Braze API key fetched from AWS SSM Parameter Store.
 * Initially undefined and fetched on the first request.
 */
let brazeApiKey: string | undefined;

/**
 * Axios request interceptor that attaches the Braze API key as a Bearer token
 * in the Authorization header of each outgoing request. If the API key is not
 * already cached, it fetches the key from AWS SSM Parameter Store using the
 * `getParameter` function.
 *
 * @throws {Error} Throws an error with code 'API_KEY_NOT_FOUND' if the Braze API key
 *                 cannot be retrieved from the Parameter Store.
 *
 * @param - The Axios request configuration object.
 * @returns - The modified Axios request configuration object with the Authorization header set.
 */
brazeAxios.interceptors.request.use(async (config) => {
  if (!brazeApiKey) {
    brazeApiKey = await getParameter(parameterStoreKey);
    if (!brazeApiKey) {
      console.error('Braze API key not found');
      throw new Error('API_KEY_NOT_FOUND');
    }
  }

  config.headers.set('Authorization', `Bearer ${brazeApiKey}`);
  config.headers.set('Content-Type', 'application/json');
  return config;
});

export interface BrazeExportUserRequest {
  external_ids?: string[];
  user_aliases?: { alias_name: string; alias_label: string }[];
  device_id?: string;
  braze_id?: string;
  email_address?: string;
  phone?: string;
  fields_to_export?: string[];
}

/**
 * Exports user data to Braze. Logs the operation and result.
 * @param brazeExportRequest - The request object for exporting user data.
 * @param logger - Logger for tracking logs.
 * @returns The response from the Braze API.
 * @throws Error if the export request fails.
 */
export async function brazeExportUsers(
  brazeExportRequest: BrazeExportUserRequest,
  logger: Logger,
  braze_api_key?: string
): Promise<AxiosResponse> {
  try {
    logger.info('brazeExportRequest', { brazeExportRequest, braze_api_key });
    if (braze_api_key) {
      logger.info('Overriding cached Braze API key with the provided key.', {
        braze_api_key
      });
      brazeApiKey = braze_api_key;
    }

    logger.info('Starting Braze user export', { brazeExportRequest });

    const response = await brazeAxios.post<AxiosResponse>(
      '/users/export/ids',
      brazeExportRequest
    );

    logger.info('Braze user export successful', { data: response.data });
    return response;
  } catch (error: any) {
    logger.error('Failed to export Braze user', { error: error.message });
    throw new Error(`BRAZE_ERROR: Export failed - ${error.message}`);
  }
}

export interface BrazeTrackRequest {
  attributes?: BrazeUserAttributes[];
  events?: BrazeCustomEvent[];
  purchases?: BrazePurchase[];
}

/**
 * Sends tracking data (attributes and events) to Braze. Logs the operation and result.
 * @param brazeTrackRequest - The request object containing user attributes and events.
 * @param logger - Logger for tracking logs.
 * @returns The response from the Braze API.
 * @throws Error if the track request fails.
 */
export async function brazeTrackUsers(
  brazeTrackRequest: BrazeTrackRequest,
  logger: Logger
): Promise<AxiosResponse> {
  try {
    logger.info('Starting Braze user tracking', { brazeTrackRequest });

    const response = await brazeAxios.post<AxiosResponse>(
      '/users/track',
      brazeTrackRequest
    );

    logger.info('Braze user tracking successful', { data: response.data });

    await sendBrazeEventsToRudderStack(brazeTrackRequest);

    return response;
  } catch (error: any) {
    logger.error('Failed to track Braze user', { error: error.toJSON() });
    throw new Error(`BRAZE_ERROR: Track failed - ${error.message}`);
  }
}

// Helper function to convert camelCase to snake_case
function toSnakeCase(str: string) {
  return str
    .replace(/([a-z0-9])([A-Z])/g, '$1_$2') // Add _ between camelCase or PascalCase transitions
    .replace(/([A-Z]+)([A-Z][a-z])/g, '$1_$2') // Add _ between acronyms and normal words
    .replace(/\s+/g, '_') // Replace spaces with _
    .toLowerCase();
}

export function brazeTransformEvent(event: any) {
  let eventType = event.name;

  // Transform the event name to snake_case
  const transformedEvent = { ...event, name: toSnakeCase(eventType) };

  // Transform only the properties to snake_case if they exist
  if (event.properties) {
    transformedEvent.properties = {};
    for (let propKey in event.properties) {
      const newPropKey = toSnakeCase(propKey);
      transformedEvent.properties[newPropKey] = event.properties[propKey];
    }
  }

  return transformedEvent;
}

export interface BrazeExportUserRequest {
  external_ids?: string[];
  user_aliases?: { alias_name: string; alias_label: string }[];
  device_id?: string;
  braze_id?: string;
  email_address?: string;
  phone?: string;
  fields_to_export?: string[];
}

// Subset of Braze user attributes that can be synced
export interface SyncBrazeUserAttributes {
  external_id?: string;
  braze_id?: string;
  email?: string;
  phone?: string;
  country?: string;
  first_name?: string;
  last_name?: string;
  time_zone?: string;
  date_of_first_session?: string;
}

/**
 * Compares the current attributes with the target set and updates Braze only if there are differences.
 * @param brazeExportRequest - The request object for exporting user attributes.
 * @param targetAttributes - The attributes to set in Braze if they differ from the current values.
 */
export async function syncBrazeUserAttributes(
  targetAttributes: SyncBrazeUserAttributes,
  braze_api_key: string,
  logger: Logger
) {
  try {
    const brazeExportRequest: BrazeExportUserRequest = {
      external_ids: [targetAttributes.external_id ?? ''],
      email_address: targetAttributes.email,
      phone: targetAttributes.phone ?? undefined,
      fields_to_export: [
        'external_id',
        'braze_id',
        'email',
        'phone',
        'country',
        'first_name',
        'last_name',
        'time_zone',
        'date_of_first_session'
      ]
    };

    logger.info('braze request', { brazeExportRequest, braze_api_key });

    // Step 1: Retrieve user attributes from Braze
    const exportResponse = await axios.post(
      `${BRAZE_URL}/users/export/ids`,
      brazeExportRequest,
      {
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${braze_api_key}`
        }
      }
    );

    logger.info(`Braze export Response ${exportResponse}`);
    const currentAttributes: BrazeUserAttributes | undefined =
      exportResponse.data?.users?.[0];
    if (!currentAttributes) {
      throw new Error('User not found in Braze export.');
    }

    // Step 2: Compare current attributes with the target set
    const attributesToUpdate: SyncBrazeUserAttributes = {};

    for (const key of Object.keys(
      targetAttributes
    ) as (keyof SyncBrazeUserAttributes)[]) {
      if (targetAttributes[key] !== currentAttributes[key]) {
        attributesToUpdate[key] = targetAttributes[key];
      }
    }

    logger.info('Braze attributeToUpdate', { attributesToUpdate });

    // Step 3: If there are differences, update Braze
    if (Object.keys(attributesToUpdate).length > 0) {
      const trackRequest: BrazeTrackRequest = {
        attributes: [
          {
            external_id: targetAttributes.external_id ?? '',
            ...attributesToUpdate
          }
        ]
      };

      const trackResponse = await axios.post(
        `${BRAZE_URL}/users/track`,
        trackRequest,
        {
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${braze_api_key}`
          }
        }
      );

      console.info(`Braze update response status: ${trackResponse.status}`);
      console.debug('Braze update response data:', trackResponse.data);
    } else {
      console.info('No updates required for Braze.');
    }
  } catch (error) {
    console.error('Error syncing Braze user attributes:', error);
  }
}
