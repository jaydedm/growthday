import { Logger } from '@aws-lambda-powertools/logger';
import { getParameter } from '@aws-lambda-powertools/parameters/ssm';
import axios, { AxiosResponse } from 'axios';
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
  logger: Logger
): Promise<AxiosResponse> {
  try {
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
